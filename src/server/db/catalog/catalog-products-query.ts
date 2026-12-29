import { and, desc, eq, inArray, isNotNull, isNull, sql } from "drizzle-orm"
import { countWhere, paging, search, type CatalogQuery } from "@/server/db/catalog/catalog-query"
import { getDb } from "@/server/db/drizzle"
import { categories, products } from "@/server/db/schema"

function storefrontBase(): string {
 return process.env.STOREFRONT_URL?.trim().replace(/\/$/, "") || "http://127.0.0.1:4322"
}

export function galleryFirst(metadata: { galleryUrls?: unknown } | null): string | null {
 const gallery = metadata?.galleryUrls
 return Array.isArray(gallery) && typeof gallery[0] === "string" ? gallery[0] : null
}

/** Counts ignore the active filter so the cards above the list stay stable. */
function productSummary() {
 const db = getDb()
 return db
 .select({
 total: sql<number>`count(*) filter (where ${products.archivedAt} is null)::int`,
 published: sql<number>`count(*) filter (where ${products.archivedAt} is null and ${products.status} = 'published')::int`,
 draft: sql<number>`count(*) filter (where ${products.archivedAt} is null and ${products.status} = 'draft')::int`,
 archived: sql<number>`count(*) filter (where ${products.archivedAt} is not null)::int`,
 })
 .from(products)
 .then((rows) => rows[0] ?? { total: 0, published: 0, draft: 0, archived: 0 })
}

export async function queryProducts(query: CatalogQuery) {
 const db = getDb()
 const scope = query.scope === "all" || query.scope === "archived" ? query.scope : "active"
 const where = and(
 scope === "all" ? undefined : scope === "archived" ? isNotNull(products.archivedAt) : isNull(products.archivedAt),
 query.status === "all" || scope === "archived" ? undefined : eq(products.status, query.status),
 query.categories.length > 0 ? inArray(products.categoryId, query.categories) : undefined,
 search([products.title, products.sku], query.q),
 )
 const categoryName = sql<string | null>`(select ${categories.name} from ${categories} where ${categories.id} = ${products.categoryId})`
 const [rows, value, summary] = await Promise.all([
 db
 .select({
 id: products.id,
 title: products.title,
 handle: products.handle,
 status: products.status,
 sku: products.sku,
 barcode: products.barcode,
 stockQuantity: products.stockQuantity,
 priceAmountMinor: products.priceAmountMinor,
 compareAtAmountMinor: products.compareAtAmountMinor,
 metadata: products.metadata,
 categoryName,
 })
 .from(products)
 .where(where)
 .orderBy(desc(products.updatedAt))
 .limit(paging(query).limit)
 .offset(paging(query).offset),
 countWhere(products, where),
 productSummary(),
 ])
 return {
 rows: rows.map((row) => ({
 id: row.id,
 title: row.title,
 handle: row.handle,
 status: row.status,
 sku: row.sku,
 barcode: row.barcode,
 stockQuantity: row.stockQuantity,
 priceAmountMinor: row.priceAmountMinor,
 compareAtAmountMinor: row.compareAtAmountMinor,
 thumbnailUrl: galleryFirst(row.metadata),
 categoryName: row.categoryName,
 storefrontUrl: `${storefrontBase()}/product/${encodeURIComponent(row.handle)}`,
 })),
 total: value,
 summary,
 }
}

/** Hide from the storefront without deleting the rows. */
export function archiveProductIds(ids: string[]) {
 if (ids.length === 0) return Promise.resolve(0)
 const db = getDb()
 const at = new Date().toISOString()
 return db
 .update(products)
 .set({ archivedAt: at, status: "draft", updatedAt: at })
 .where(and(inArray(products.id, ids), isNull(products.archivedAt)))
 .returning({ id: products.id })
 .then((rows) => rows.length)
}
