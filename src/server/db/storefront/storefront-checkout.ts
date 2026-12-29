import { and, eq, sql } from "drizzle-orm"
import { getDb } from "@/server/db/drizzle"
import { newId } from "@/server/db/ids"
import type { DbTx } from "@/server/db/tx"
import {
 abandonedCarts,
 orderEvents,
 orderItems,
 orders,
 paymentAttempts,
} from "@/server/db/schema"
import type { CartItem } from "@/server/db/schema/metadata"
import { StockShortError, takeStock } from "@/server/db/storefront/storefront-stock"
import {
 merchandiseTotalMinor,
 quotePrices,
 quotePromotion,
 recordCampaignUse,
 type PromoLine,
} from "@/server/db/storefront/storefront-pricing"
import { customerFromToken } from "@/server/db/storefront/storefront-account"
import { getStoreSettings } from "@/server/db/store-settings"
import { createCheckoutSession, paymentConfigured } from "@/server/services/payment"
import { deliverOrderConfirmation } from "@/server/db/order-mail"

/**
 * Turns a cart into a pending order and a hosted payment session. Amounts are
 * recomputed here from the database; the prices the browser sends are ignored.
 * The order, its lines, and the payment attempt are one transaction, and the
 * stock is reserved inside it, so two checkouts cannot sell the last unit
 * twice. Without a payment provider nothing is written: an order that cannot
 * be paid would only lock its stock.
 */

export type CheckoutItem = { variantId: string; quantity: number }

export type CheckoutAddress = {
 firstName?: string
 lastName?: string
 email?: string
 phone?: string
 address1?: string
 city?: string
 province?: string
 postalCode?: string
 countryCode?: string
}

export type CheckoutResult =
 | { ok: true; orderId: string; displayId: number; totalAmount: number; url: string | null; reason?: string }
 | { ok: false; error: string }

/** Pure order total (minor units): merchandise − discount, never below 0, then the flat shipping fee.
 * The fee is whatever the store had set when the order was placed. The browser does not send it. */
export function orderTotalMinor(merchandiseMinor: number, discountMinor: number, shippingMinor = 0): number {
 const goods = Math.max(0, merchandiseMinor - discountMinor)
 const shipping = Number.isFinite(shippingMinor) ? Math.max(0, Math.round(shippingMinor)) : 0
 return goods + shipping
}

function clean(value: unknown, max = 200): string {
 return typeof value === "string" ? value.trim().slice(0, max) : ""
}

/** Postgres `unique_violation`. The driver nests it under `cause`. */
function isUniqueViolation(error: unknown): boolean {
 return (
 typeof error === "object" &&
 error !== null &&
 "cause" in error &&
 typeof error.cause === "object" &&
 error.cause !== null &&
 "code" in error.cause &&
 error.cause.code === "23505"
 )
}

async function recordEvent(tx: DbTx, orderId: string, type: string, payload?: Record<string, unknown>) {
 await tx.insert(orderEvents).values({
 id: newId(`evt_${orderId}_${type}`),
 orderId,
 type,
 payload: payload ?? null,
 actor: "storefront",
 createdAt: new Date().toISOString(),
 })
}

/**
 * Remember a cart the moment the shopper types an email, so it can be
 * reminded if they leave. The same email updates the one row instead of
 * piling up copies, and a completed order deletes it.
 */
export async function rememberCart(input: {
 email: string
 items: CheckoutItem[]
}): Promise<{ ok: true } | { ok: false }> {
 const email = clean(input.email, 200).toLowerCase()
 if (!email.includes("@")) return { ok: false }
 const requested = input.items.filter((item) => item.variantId && item.quantity > 0)
 if (requested.length === 0) return { ok: false }

 const prices = await quotePrices(requested.map((item) => item.variantId))
 const items: CartItem[] = []
 let itemsCount = 0
 let totalAmountMinor = 0
 for (const item of requested) {
 const quote = prices[item.variantId]
 if (!quote) continue
 const quantity = Math.min(20, Math.max(1, Math.round(item.quantity)))
 itemsCount += quantity
 totalAmountMinor += quote.priceAmount * quantity
 items.push({ variantId: item.variantId, quantity, title: quote.title, unitAmountMinor: quote.priceAmount })
 }
 if (itemsCount === 0) return { ok: false }

 const db = getDb()
 const now = new Date().toISOString()
 const values = { customerEmail: email, kind: "guest" as const, itemsCount, totalAmountMinor, items, updatedAt: now }
 // The unique index is on `lower(customer_email)`, which Drizzle cannot name as
 // an upsert target, so a conflict is caught and turned into the update. Two
 // requests racing here still end on one row: the index rejects the second
 // insert and this writes over the first.
 try {
 await db.insert(abandonedCarts).values({ id: newId("cart"), reminderStatus: "awaiting", ...values })
 } catch (error) {
 if (!isUniqueViolation(error)) throw error
 await db.update(abandonedCarts).set(values).where(sql`lower(${abandonedCarts.customerEmail}) = ${email}`)
 }
 return { ok: true }
}

export async function startCheckout(input: {
 items: CheckoutItem[]
 address: CheckoutAddress
 promoCode?: string | null
 sessionToken?: string | null
}): Promise<CheckoutResult> {
 if (!paymentConfigured()) return { ok: false, error: "Payment is not set up yet, so checkout is closed." }

 const customer = await customerFromToken(input.sessionToken ?? null)
 const email = (customer?.email || clean(input.address.email, 200)).trim().toLowerCase()
 const name = `${clean(input.address.firstName, 100)} ${clean(input.address.lastName, 100)}`.trim()
 || `${customer?.firstName ?? ""} ${customer?.lastName ?? ""}`.trim()
 if (!email || !name) return { ok: false, error: "A name and email are required." }

 const requested = input.items.filter((item) => item.variantId && item.quantity > 0)
 if (requested.length === 0) return { ok: false, error: "The cart is empty." }

 const prices = await quotePrices(requested.map((item) => item.variantId))
 const lines: PromoLine[] = []
 const resolved: {
 variantId: string
 productId: string
 name: string
 quantity: number
 unitAmountMinor: number
 }[] = []
 for (const item of requested) {
 const quote = prices[item.variantId]
 if (!quote) return { ok: false, error: "A product in the cart is no longer available." }
 const quantity = Math.min(20, Math.max(1, Math.round(item.quantity)))
 lines.push({ productId: quote.productId, variantId: item.variantId, quantity, unitPriceMinor: quote.priceAmount })
 resolved.push({
 variantId: item.variantId,
 productId: quote.productId,
 name: quote.title,
 quantity,
 unitAmountMinor: quote.priceAmount,
 })
 }

 const promo = await quotePromotion({ code: input.promoCode, lines })
 const merchandise = merchandiseTotalMinor(lines)
 // Read inside the request, not at module load, so a currency or fee change
 // takes effect on the next order instead of waiting for the server to restart.
 const settings = await getStoreSettings()
 const currency = settings.currency.toLowerCase()
 const shippingMinor = Math.max(0, settings.shippingAmountMinor)
 const totalAmount = orderTotalMinor(merchandise, promo.merchandiseDiscountMinor, shippingMinor)

 const db = getDb()
 const now = new Date().toISOString()
 const id = newId("ord")

 let placed
 try {
 placed = await db.transaction(async (tx) => {
 const [row] = await tx.insert(orders).values({
 id,
 customerId: customer?.id ?? null,
 customerName: name,
 customerEmail: email,
 customerType: "individual",
 status: "pending",
 paymentStatus: "pending",
 currencyCode: currency,
 totalAmountMinor: totalAmount,
 itemCount: resolved.reduce((sum, item) => sum + item.quantity, 0),
 shippingLabel: clean(input.address.city, 120),
 metadata: {
 address: {
 first_name: clean(input.address.firstName, 100),
 last_name: clean(input.address.lastName, 100),
 email,
 phone: clean(input.address.phone, 40) || null,
 address_1: clean(input.address.address1, 200) || null,
 city: clean(input.address.city, 80) || null,
 province: clean(input.address.province, 80) || null,
 postal_code: clean(input.address.postalCode, 20) || null,
 country_code: (clean(input.address.countryCode, 2) || "US").toUpperCase(),
 },
 promoCode: promo.applied[0]?.code ?? null,
 campaignId: promo.applied[0]?.promotionId ?? null,
 discountMinor: promo.merchandiseDiscountMinor,
 shippingMinor,
 },
 createdAt: now,
 updatedAt: now,
 }).returning({ displayId: orders.displayId })
 await tx.insert(orderItems).values(
 resolved.map((item, index) => ({
 id: `${id}_item_${index}`,
 orderId: id,
 name: item.name,
 sku: null,
 productId: item.productId,
 variantId: item.variantId === item.productId ? null : item.variantId,
 quantity: item.quantity,
 unitAmountMinor: item.unitAmountMinor,
 })),
 )
 await tx.insert(paymentAttempts).values({
 id: `pay_${id}`,
 orderId: id,
 customerName: name,
 customerEmail: email,
 paymentStatus: "pending",
 totalAmountMinor: totalAmount,
 currencyCode: currency,
 provider: "card",
 createdAt: now,
 })
 // Reserved here, not at capture. A pending order already holds its units,
 // so a second checkout cannot sell them while this one waits to be paid.
 const reserved = await takeStock(id, -1, tx)
 if (!reserved) throw new StockShortError()
 await recordEvent(tx, id, "created", { totalAmount, discountMinor: promo.merchandiseDiscountMinor, shippingMinor })
 await tx.delete(abandonedCarts).where(sql`lower(${abandonedCarts.customerEmail}) = ${email}`)
 return row
 })
 } catch (error) {
 if (error instanceof StockShortError) return { ok: false, error: "Not enough stock for this order." }
 throw error
 }
 if (!placed) return { ok: false, error: "The order could not be placed." }

 const url = await createCheckoutSession({
 orderId: id,
 displayId: placed.displayId,
 email,
 currency,
 items: resolved,
 discountMinor: promo.merchandiseDiscountMinor,
 shippingMinor,
 })
 // The key was present, but the provider gave no session. Leave no unpaid
 // order behind: cancel it, which returns the stock reserved above.
 if (!url) {
 await cancelUnpaid(id)
 return { ok: false, error: "Payment could not be started. Nothing was charged." }
 }
 // No confirmation yet. The mail goes out when the charge is captured.
 return { ok: true, orderId: id, displayId: placed.displayId, totalAmount, url }
}

/** Drop an order whose payment session never opened, and give its stock back. */
async function cancelUnpaid(id: string): Promise<void> {
 const { applyStatusEffects, planStatusEffects } = await import("@/server/db/order-status")
 const stamp = new Date().toISOString()
 const effects = await planStatusEffects(id, "cancelled", stamp, null)
 await getDb().transaction(async (tx) => {
 await applyStatusEffects(id, effects, tx)
 await tx
 .update(orders)
 .set({ status: "cancelled", updatedAt: stamp })
 .where(and(eq(orders.id, id), eq(orders.paymentStatus, "pending")))
 })
}

/**
 * The payment provider reports a completed session. Capture only when the
 * charged amount and currency match the order, and the campaign still has a
 * redemption left. The redemption is spent before the order is marked
 * captured, so a spent campaign never flips the order and then flips it back.
 * A mismatch leaves the order pending and its stock reserved.
 * Stock was taken when the order was placed, so a capture does not take it
 * again. The confirmation mail goes out only after the capture commits.
 */
export async function captureCheckout(
 orderId: string,
 sessionId: string,
 paid?: { amountMinor: number; currency?: string },
): Promise<boolean> {
 const db = getDb()
 const [current] = await db
 .select({
 totalAmountMinor: orders.totalAmountMinor,
 currencyCode: orders.currencyCode,
 customerEmail: orders.customerEmail,
 displayId: orders.displayId,
 })
 .from(orders)
 .where(sql`${orders.id} = ${orderId} and ${orders.paymentStatus} = 'pending'`)
 .limit(1)
 if (!current) return false
 const currency = (paid?.currency ?? current.currencyCode).toLowerCase()
 // The charge has to match the order itself, not the currency the store uses
 // today: an order placed before a switch is still owed in its own currency.
 if (
 (paid && paid.amountMinor !== current.totalAmountMinor) ||
 currency !== current.currencyCode.toLowerCase()
 ) {
 return false
 }
 const now = new Date().toISOString()
 const captured = await db.transaction(async (tx) => {
 const [order] = await tx
 .select({ id: orders.id, metadata: orders.metadata })
 .from(orders)
 .where(sql`${orders.id} = ${orderId} and ${orders.paymentStatus} = 'pending'`)
 .limit(1)
 .for("update")
 if (!order) return false
 const campaignId = order.metadata?.campaignId
 // Spend the redemption first. If the limit is already used, the order never
 // leaves pending and nothing has to be undone.
 if (campaignId && !(await recordCampaignUse(campaignId, tx))) return false
 await tx
 .update(orders)
 .set({ paymentStatus: "captured", status: "processing", updatedAt: now })
 .where(sql`${orders.id} = ${orderId} and ${orders.paymentStatus} = 'pending'`)
 await tx
 .update(paymentAttempts)
 .set({ paymentStatus: "captured", externalId: sessionId })
 .where(sql`${paymentAttempts.orderId} = ${orderId} and ${paymentAttempts.provider} = 'card'`)
 await recordEvent(tx, orderId, "payment_captured", { sessionId })
 return true
 })
 if (!captured) return false
 // After the commit. A lost receipt must not undo a payment that already matched.
 try {
 await deliverOrderConfirmation(orderId)
 } catch {
 // The panel shows the receipt as unsent and can try again.
 }
 return true
}
