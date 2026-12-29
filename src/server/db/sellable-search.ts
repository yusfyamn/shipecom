import { and, asc, eq, inArray, isNull } from "drizzle-orm"
import { search } from "@/server/db/catalog/catalog-query"
import { getDb } from "@/server/db/drizzle"
import { productVariants, products } from "@/server/db/schema"

/** One thing the panel can sell by hand: a variant, or a product that has none. */
export type SellableHit = {
 id: string
 title: string
 unitAmountMinor: number
 stockQuantity: number
}

/**
 * Published products matching a name, handle, or SKU, expanded to the variant
 * the stock actually moves. A product with variants is not sold as itself.
 */
export async function searchSellable(q: string): Promise<SellableHit[]> {
 const term = q.trim()
 if (term.length < 2) return []
 const db = getDb()
 const rows = await db
 .select({
 id: products.id,
 title: products.title,
 priceAmountMinor: products.priceAmountMinor,
 stockQuantity: products.stockQuantity,
 })
 .from(products)
 .where(
 and(
 isNull(products.archivedAt),
 eq(products.status, "published"),
 search([products.title, products.handle, products.sku], term),
 ),
 )
 .orderBy(asc(products.title))
 .limit(8)
 if (rows.length === 0) return []

 const variants = await db
 .select({
 id: productVariants.id,
 productId: productVariants.productId,
 title: productVariants.title,
 priceAmountMinor: productVariants.priceAmountMinor,
 stockQuantity: productVariants.stockQuantity,
 })
 .from(productVariants)
 .where(inArray(productVariants.productId, rows.map((row) => row.id)))
 .orderBy(asc(productVariants.rank))

 const byProduct = new Map<string, typeof variants>()
 for (const variant of variants) {
 const list = byProduct.get(variant.productId) ?? []
 list.push(variant)
 byProduct.set(variant.productId, list)
 }

 const hits: SellableHit[] = []
 for (const product of rows) {
 const own = byProduct.get(product.id) ?? []
 if (own.length === 0) {
 hits.push({
 id: product.id,
 title: product.title,
 unitAmountMinor: product.priceAmountMinor,
 stockQuantity: product.stockQuantity,
 })
 continue
 }
 for (const variant of own) {
 hits.push({
 id: variant.id,
 title: `${product.title} — ${variant.title}`,
 unitAmountMinor: variant.priceAmountMinor,
 stockQuantity: variant.stockQuantity,
 })
 }
 }
 return hits.slice(0, 12)
}
