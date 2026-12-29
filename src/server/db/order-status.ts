import { and, eq, lt } from "drizzle-orm"
import { getStoreCurrencyCode } from "./store-settings"
import { getDb } from "./drizzle"
import { newId } from "./ids"
import type { DbTx } from "./tx"
import { orderItems, orders } from "./schema"
import type { OrderMetadata } from "./schema/metadata"
import { quotePrices } from "./storefront/storefront-pricing"
import { StockShortError, takeStock } from "./storefront/storefront-stock"

export type ManualOrderLine = { variantId: string; quantity: number }

export type ManualOrderInput = {
 customerName: string
 customerEmail: string
 lines: ManualOrderLine[]
}

/** The panel shows this. `stock` means the shelf was short. `unavailable` means a line is not for sale. */
export class ManualOrderError extends Error {
 constructor(readonly code: "stock" | "unavailable" | "empty") {
 super(code)
 }
}

/**
 * An order typed in by hand, for money already taken. Each line is a real
 * product or variant. The price comes from the database, and the stock moves
 * in the same write as the order. A short line refuses the whole order.
 */
export async function insertManualOrder(input: ManualOrderInput) {
 const requested = input.lines.filter((line) => line.variantId && line.quantity > 0)
 const prices = await quotePrices(requested.map((line) => line.variantId))
 const resolved: {
 variantId: string
 productId: string
 name: string
 quantity: number
 unitAmountMinor: number
 }[] = []
 for (const line of requested) {
 const quote = prices[line.variantId]
 if (!quote) throw new ManualOrderError("unavailable")
 const quantity = Math.min(20, Math.max(1, Math.round(line.quantity)))
 resolved.push({
 variantId: line.variantId,
 productId: quote.productId,
 name: quote.title,
 quantity,
 unitAmountMinor: quote.priceAmount,
 })
 }
 if (resolved.length === 0) throw new ManualOrderError("empty")
 const totalAmount = resolved.reduce((sum, line) => sum + line.unitAmountMinor * line.quantity, 0)
 if (totalAmount <= 0) throw new ManualOrderError("empty")

 const db = getDb()
 const id = newId("ord")
 const now = new Date().toISOString()
 const itemCount = resolved.reduce((sum, line) => sum + line.quantity, 0)
 const currencyCode = await getStoreCurrencyCode()
 try {
 return await db.transaction(async (tx) => {
 const [row] = await tx
 .insert(orders)
 .values({
 id,
 customerName: input.customerName,
 customerEmail: input.customerEmail.trim().toLowerCase(),
 customerType: "individual",
 status: "processing",
 paymentStatus: "captured",
 currencyCode,
 totalAmountMinor: totalAmount,
 itemCount,
 shippingLabel: "In person",
 metadata: { shippingMinor: 0, discountMinor: 0 },
 createdAt: now,
 updatedAt: now,
 })
 .returning()
 const items = resolved.map((line, index) => ({
 id: `${id}_item_${index}`,
 orderId: id,
 name: line.name,
 sku: null,
 productId: line.productId,
 variantId: line.variantId === line.productId ? null : line.variantId,
 quantity: line.quantity,
 unitAmountMinor: line.unitAmountMinor,
 }))
 await tx.insert(orderItems).values(items)
 const reserved = await takeStock(id, -1, tx)
 if (!reserved) throw new StockShortError()
 return { row: row!, items }
 })
 } catch (error) {
 if (error instanceof StockShortError) throw new ManualOrderError("stock")
 throw error
 }
}

/**
 * An order belongs on the main Orders list only once its payment is settled.
 * Failed attempts and incomplete checkouts live on Payments, not here.
 */
export const SETTLED_PAYMENT_STATUSES = ["captured", "paid", "refunded"] as const

export function isSettledPayment(paymentStatus: string): boolean {
 return (SETTLED_PAYMENT_STATUSES as readonly string[]).includes(paymentStatus)
}

const CAPTURED: readonly string[] = SETTLED_PAYMENT_STATUSES

export type StatusEffects = {
 existing: typeof orders.$inferSelect | undefined
 restoresStock: boolean
 returnsRedemption: boolean
 campaignId: string | null
 metadata: OrderMetadata | undefined
}

/**
 * What a status change gives back. Stock is reserved when the order is placed,
 * so cancelling an unpaid order returns it too — otherwise an abandoned
 * checkout holds its units until someone notices. The campaign redemption is
 * spent only at capture, so only a captured order gives that back. Each is
 * returned once.
 */
export async function planStatusEffects(
 id: string,
 status: string,
 now: string,
 refundReason: string | null,
): Promise<StatusEffects> {
 const refunding = status === "refunded"
 const cancelling = status === "cancelled"
 const [existing] =
 refunding || cancelling ? await getDb().select().from(orders).where(eq(orders.id, id)).limit(1) : []
 const meta = existing?.metadata ?? null
 const captured = CAPTURED.includes(existing?.paymentStatus ?? "")
 // A refund records its own flag so it cannot restore stock twice. A cancel
 // has no such flag, so only the first transition into cancelled counts.
 const restoresStock =
 (refunding && !meta?.refund?.stockRestored && captured) ||
 (cancelling && existing?.status !== "cancelled")
 const campaignId = meta?.campaignId ?? null
 const returnsRedemption = (refunding || cancelling) && captured && campaignId !== null
 const changesMeta = refunding || returnsRedemption
 return {
 existing,
 restoresStock,
 returnsRedemption,
 campaignId,
 metadata: changesMeta
 ? {
 ...(existing?.metadata ?? {}),
 ...(returnsRedemption ? { campaignId: null } : {}),
 ...(refunding
 ? { refund: { refundedAt: now, reason: refundReason, stockRestored: restoresStock || Boolean(meta?.refund?.stockRestored) } }
 : {}),
 }
 : undefined,
 }
}

/**
 * Put back what a capture took, before the order forgets it. Both run while the
 * order still records them, so a failure leaves the flag set and a retry
 * returns them again instead of losing them.
 */
/**
 * A checkout that was never paid holds its stock. After a day it is cancelled,
 * which returns the reservation. Captured orders are untouched. The server
 * sweeps for these on its own; the orders and payments lists do it as well,
 * so opening one does not wait for the hour.
 */
export const PENDING_ORDER_TTL_MS = 24 * 60 * 60 * 1000

export async function expirePendingOrders(now = Date.now()): Promise<number> {
 const cutoff = new Date(now - PENDING_ORDER_TTL_MS).toISOString()
 const stale = await getDb()
 .select({ id: orders.id })
 .from(orders)
 .where(and(eq(orders.paymentStatus, "pending"), eq(orders.status, "pending"), lt(orders.createdAt, cutoff)))
 let expired = 0
 for (const row of stale) {
 const stamp = new Date(now).toISOString()
 // The stock goes back in the same write as the cancellation, so a failure
 // retries both instead of returning the units and leaving the order pending.
 const effects = await planStatusEffects(row.id, "cancelled", stamp, null)
 const updated = await getDb().transaction(async (tx) => {
 await applyStatusEffects(row.id, effects, tx)
 return tx
 .update(orders)
 .set({ status: "cancelled", updatedAt: stamp })
 .where(and(eq(orders.id, row.id), eq(orders.paymentStatus, "pending")))
 .returning({ id: orders.id })
 })
 if (updated.length > 0) expired += 1
 }
 return expired
}

export async function applyStatusEffects(id: string, effects: StatusEffects, tx?: DbTx) {
 if (!effects.returnsRedemption && !effects.restoresStock) return
 const { releaseCampaignUse } = await import("@/server/db/storefront/storefront-pricing")
 const { takeStock } = await import("@/server/db/storefront/storefront-stock")
 const run = async (db: DbTx) => {
 if (effects.returnsRedemption && effects.campaignId) await releaseCampaignUse(effects.campaignId, db)
 if (effects.restoresStock) await takeStock(id, 1, db)
 }
 // Join the caller's transaction when there is one, so the stock and the order
 // update commit together. Alone, this is its own transaction: the redemption
 // and the stock still move as one write.
 if (tx) await run(tx)
 else await getDb().transaction(run)
}
