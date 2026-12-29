import { and, desc, eq, inArray, sql } from "drizzle-orm"
import { getDb } from "@/server/db/drizzle"
import { countWhere, paging, search, type CatalogQuery } from "@/server/db/catalog/catalog-query"
import { galleryFirst } from "@/server/db/catalog/catalog-products-query"
import { abandonedCarts, productVariants, products, reviews } from "@/server/db/schema"
import type { CartItem } from "@/server/db/schema/metadata"

export async function abandonedCartsByIds(ids: string[]) {
 if (ids.length === 0) return []
 return getDb().select().from(abandonedCarts).where(inArray(abandonedCarts.id, ids))
}

export async function markCartRemindersSent(ids: string[]) {
 if (ids.length === 0) return 0
 const updated = await getDb()
 .update(abandonedCarts)
 .set({ reminderStatus: "sent" })
 .where(inArray(abandonedCarts.id, ids))
 .returning({ id: abandonedCarts.id })
 return updated.length
}

export async function queryAbandonedCarts(query: CatalogQuery) {
 const db = getDb()
 const where = and(
 query.status === "all" ? undefined : eq(abandonedCarts.kind, query.status),
 query.scope === "awaiting" || query.scope === "sent"
 ? eq(abandonedCarts.reminderStatus, query.scope)
 : undefined,
 search([abandonedCarts.customerName, abandonedCarts.customerEmail], query.q),
 )
 const [rows, value, summary] = await Promise.all([
 db
 .select()
 .from(abandonedCarts)
 .where(where)
 .orderBy(desc(abandonedCarts.updatedAt))
 .limit(paging(query).limit)
 .offset(paging(query).offset),
 countWhere(abandonedCarts, where),
 // Counts ignore the active filter so the cards above the list stay stable.
 db
 .select({
 total: sql<number>`count(*)::int`,
 recoverable: sql<number>`count(*) filter (where ${abandonedCarts.customerEmail} <> '')::int`,
 awaiting: sql<number>`count(*) filter (where ${abandonedCarts.reminderStatus} = 'awaiting' and ${abandonedCarts.customerEmail} <> '')::int`,
 valueMinor: sql<number>`coalesce(sum(${abandonedCarts.totalAmountMinor}) filter (where ${abandonedCarts.customerEmail} <> ''), 0)::int`,
 })
 .from(abandonedCarts)
 .then((result) => result[0] ?? { total: 0, recoverable: 0, awaiting: 0, valueMinor: 0 }),
 ])
 return { rows: await withCartImages(rows), total: value, summary }
}

/** The photo and the product page a line points at. A product that has since
 * been removed still shows its saved title, just without a link. */
async function withCartImages<T extends { items: CartItem[] }>(rows: T[]) {
 const variantIds = [...new Set(rows.flatMap((row) => row.items.map((item) => item.variantId)))]
 const found = variantIds.length === 0 ? [] : await getDb()
 .select({
 variantId: productVariants.id,
 productId: products.id,
 imageUrl: productVariants.imageUrl,
 metadata: products.metadata,
 })
 .from(productVariants)
 .innerJoin(products, eq(products.id, productVariants.productId))
 .where(inArray(productVariants.id, variantIds))
 const byVariant = new Map(found.map((row) => [row.variantId, row]))
 return rows.map(({ items, ...row }) => ({
 ...row,
 items: items.map((item) => {
 const match = byVariant.get(item.variantId)
 return {
 ...plain(item),
 productId: match?.productId ?? null,
 imageUrl: match?.imageUrl || galleryFirst(match?.metadata ?? null),
 }
 }),
 }))
}

function plain(item: CartItem) {
 return { variantId: item.variantId, quantity: item.quantity, title: item.title, unitAmountMinor: item.unitAmountMinor }
}

export async function setReviewStatus(ids: string[], status: "approved" | "rejected") {
 if (ids.length === 0) return 0
 const db = getDb()
 const rows = await db
 .update(reviews)
 .set({ status })
 .where(inArray(reviews.id, ids))
 .returning({ id: reviews.id })
 return rows.length
}

export async function queryReviews(query: CatalogQuery) {
 const db = getDb()
 const where = and(
 query.status === "all" ? undefined : eq(reviews.status, query.status),
 search([reviews.productTitle, reviews.customerName, reviews.customerEmail], query.q),
 )
 const [rows, value] = await Promise.all([
 db
 .select()
 .from(reviews)
 .where(where)
 .orderBy(desc(reviews.createdAt))
 .limit(paging(query).limit)
 .offset(paging(query).offset),
 countWhere(reviews, where),
 ])
 return { rows, total: value }
}
