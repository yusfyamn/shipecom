import { and, eq, inArray, isNull, lte, or, sql } from "drizzle-orm"
import { getDb } from "@/server/db/drizzle"
import type { DbTx } from "@/server/db/tx"
import { campaigns, productCollections, productVariants, products } from "@/server/db/schema"

/**
 * Authoritative pricing for the storefront. The browser holds the cart lines,
 * but every amount it displays comes back from here, so a stale local price
 * can never be what the customer pays.
 */

export type PriceQuote = { productId: string; priceAmount: number; compareAtPrice: number | null; title: string }

export async function quotePrices(ids: string[]): Promise<Record<string, PriceQuote>> {
 const unique = [...new Set(ids.filter(Boolean))]
 if (unique.length === 0) return {}
 const db = getDb()
 const productRows = await db
 .select({
 id: products.id,
 productId: products.id,
 title: products.title,
 priceAmountMinor: products.priceAmountMinor,
 compareAtAmountMinor: products.compareAtAmountMinor,
 })
 .from(products)
 .where(and(inArray(products.id, unique), eq(products.status, "published"), isNull(products.archivedAt)))
 const variantRows = await db
 .select({
 id: productVariants.id,
 productId: productVariants.productId,
 title: sql<string>`${products.title} || ' — ' || ${productVariants.title}`,
 priceAmountMinor: productVariants.priceAmountMinor,
 compareAtAmountMinor: productVariants.compareAtAmountMinor,
 })
 .from(productVariants)
 .innerJoin(products, eq(products.id, productVariants.productId))
 .where(
 and(inArray(productVariants.id, unique), eq(products.status, "published"), isNull(products.archivedAt)),
 )
 return Object.fromEntries(
 [...productRows, ...variantRows].map((row) => [
 row.id,
 {
 productId: row.productId,
 priceAmount: row.priceAmountMinor,
 title: row.title,
 compareAtPrice:
 row.compareAtAmountMinor != null && row.compareAtAmountMinor > row.priceAmountMinor
 ? row.compareAtAmountMinor
 : null,
 },
 ]),
 )
}

import { amountOffFor, buyXGetYFor, discountFor, merchandiseTotalMinor, type PromoLine } from "@/server/db/storefront/storefront-discount"

export type { PromoLine }
export { amountOffFor, buyXGetYFor, discountFor, merchandiseTotalMinor }

export type PromoQuote = {
 merchandiseDiscountMinor: number
 totalDiscountMinor: number
 applied: {
 promotionId: string
 code: string | null
 name: string | null
 kind: string
 class: string
 application: string
 discountMinor: number
 label: string
 }[]
 rejectedCode: { code: string; reason: string } | null
}

const NO_DISCOUNT: PromoQuote = {
 merchandiseDiscountMinor: 0,
 totalDiscountMinor: 0,
 applied: [],
 rejectedCode: null,
}

type CampaignRow = typeof campaigns.$inferSelect

/** Products a scoped campaign discounts. "order" returns null, meaning every line. */
async function scopeProductIds(campaign: CampaignRow): Promise<Set<string> | null> {
 if (campaign.scope === "products") {
 const ids = campaign.scopeId?.split(",").map((id) => id.trim()).filter(Boolean) ?? []
 return new Set(ids)
 }
 if (campaign.scope === "collection" && campaign.scopeId) {
 const rows = await getDb()
 .select({ productId: productCollections.productId })
 .from(productCollections)
 .where(eq(productCollections.collectionId, campaign.scopeId))
 return new Set(rows.map((row) => row.productId))
 }
 return null
}

/**
 * One campaign per cart: an automatic one applies on its own, a code applies
 * only when it matches and replaces it. Stacking is deliberately not supported.
 * A campaign only counts while its date window is open and its status is active.
 */
export async function quotePromotion(input: {
 code?: string | null
 lines: PromoLine[]
}): Promise<PromoQuote> {
 const db = getDb()
 const now = new Date().toISOString()
 const rows = await db
 .select()
 .from(campaigns)
 .where(
 and(
 eq(campaigns.status, "active"),
 or(isNull(campaigns.startsAt), lte(campaigns.startsAt, now)),
 or(isNull(campaigns.endsAt), sql`${campaigns.endsAt} > ${now}`),
 ),
 )

 const merchandise = merchandiseTotalMinor(input.lines)
 const code = input.code?.trim().toUpperCase() || null
 const coded = code ? rows.find((row) => row.application === "code" && row.code.toUpperCase() === code) : undefined
 const automatic = rows.find((row) => row.application === "automatic")
 const chosen = coded ?? automatic

 const reject = (reason: string): PromoQuote =>
 code && chosen === coded ? { ...NO_DISCOUNT, rejectedCode: { code, reason } } : NO_DISCOUNT

 if (!chosen) return reject("invalid")
 const floor = chosen.requirementMinor ?? (chosen.method === "amount_off" ? null : chosen.minSubtotalMinor)
  if (floor != null && merchandise < floor) return reject("min_not_met")

  const productIds = await scopeProductIds(chosen)
  const eligible = productIds ? input.lines.filter((line) => productIds.has(line.productId)) : input.lines
  const base = merchandiseTotalMinor(eligible)
  const discount =
    chosen.method === "percent" || chosen.method === "fixed"
      ? discountFor(chosen.method, chosen.value, base)
      : chosen.method === "amount_off"
        ? amountOffFor(chosen.value, chosen.minSubtotalMinor ?? 0, base)
        : chosen.method === "buy_x_get_y"
          ? buyXGetYFor(eligible, chosen.buyQuantity ?? 0, chosen.getQuantity ?? 0)
          : 0
 if (discount <= 0) return reject("not_applicable")

 return {
 merchandiseDiscountMinor: discount,
 totalDiscountMinor: discount,
 applied: [
 {
 promotionId: chosen.id,
 code: chosen.application === "code" ? chosen.code : null,
 name: chosen.name,
 kind: chosen.method,
 class: chosen.scope,
 application: chosen.application,
 discountMinor: discount,
 label: chosen.name ?? chosen.code,
 },
 ],
 rejectedCode: null,
 }
}

/**
 * Count one redemption once payment is captured, never when the order is created.
 * The limit is checked in the same write, so two captures cannot both pass it.
 */
export async function recordCampaignUse(campaignId: string, tx: DbTx = getDb()): Promise<boolean> {
 const rows = await tx
 .update(campaigns)
 .set({ usageCount: sql`${campaigns.usageCount} + 1` })
 .where(
 and(
 eq(campaigns.id, campaignId),
 or(isNull(campaigns.usageLimit), sql`${campaigns.usageCount} < ${campaigns.usageLimit}`),
 ),
 )
 .returning({ id: campaigns.id })
 return rows.length > 0
}

/**
 * Give a redemption back when a captured order is refunded or cancelled.
 * A count already at zero is left alone, so the same order cannot return it twice.
 */
export async function releaseCampaignUse(campaignId: string, tx: DbTx = getDb()): Promise<void> {
 await tx
 .update(campaigns)
 .set({ usageCount: sql`greatest(0, ${campaigns.usageCount} - 1)` })
 .where(and(eq(campaigns.id, campaignId), sql`${campaigns.usageCount} > 0`))
}
