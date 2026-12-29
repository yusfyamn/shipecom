import { variantOptions } from "../catalog/variant-options"
import { and, asc, desc, eq, ilike, inArray, isNull, or, sql } from "drizzle-orm"
import { getDb } from "@/server/db/drizzle"
import { getStoreCurrencyCode } from "@/server/db/store-settings"
import { categories, collections, productCollections, productVariants, products } from "@/server/db/schema"

/**
 * Public catalog reads for the storefront. No admin session: every query is
 * pinned to published, non-archived rows. Money stays integer minor units;
 * the storefront never recomputes it.
 */

const PAGE_LIMIT_MAX = 60

type ProductRow = typeof products.$inferSelect

function galleryOf(metadata: { galleryUrls?: unknown } | null): string[] {
 const urls = metadata?.galleryUrls
 return Array.isArray(urls) ? urls.filter((url): url is string => typeof url === "string") : []
}

function publishedWhere() {
 return and(eq(products.status, "published"), isNull(products.archivedAt))
}

type VariantRow = typeof productVariants.$inferSelect

function optionsOf(variant: VariantRow, row: ProductRow) {
 return variantOptions(row.metadata, variant).filter(o => o.value).map(({ title, value }) => ({ value, option: { title } }))
}

/** A product with no variant rows is sold as itself, at its own price. */
function variantsOf(row: ProductRow, extra: VariantRow[], currency: string) {
 const base = {
 id: row.id,
 title: row.title,
 sku: row.sku,
 inventory_quantity: row.stockQuantity,
 compare_at_price: row.compareAtAmountMinor,
 options: [] as ReturnType<typeof optionsOf>,
 prices: [{ id: row.id, amount: row.priceAmountMinor, currency_code: currency }],
 metadata: {} as Record<string, unknown>,
 }
 const rows = extra
 .slice()
 .sort((a, b) => a.rank - b.rank)
 .map((variant) => ({
 id: variant.id,
 title: variant.title,
 sku: variant.sku,
 inventory_quantity: variant.stockQuantity,
 compare_at_price: variant.compareAtAmountMinor,
 options: optionsOf(variant, row),
 prices: [{ id: variant.id, amount: variant.priceAmountMinor, currency_code: currency }],
 metadata: variant.imageUrl ? { image_url: variant.imageUrl } : {},
 }))
 return rows.length > 0 ? rows : [base]
}

function toProduct(
 row: ProductRow,
 category: { id: string; name: string; handle: string } | null,
 collectionHandles: string[],
 extra: VariantRow[] = [],
 currency = "usd",
) {
 const gallery = galleryOf(row.metadata)
 return {
 id: row.id,
 handle: row.handle,
 title: row.title,
 description: row.description || null,
 shortDescription: row.shortDescription || null,
 thumbnail: gallery[0] ?? null,
 images: gallery.map((url) => ({ url })),
 variants: variantsOf(row, extra, currency),
 categories: category ? [category] : [],
 collectionHandles,
 seoTitle: row.metadata?.seo?.title || null,
 seoDescription: row.metadata?.seo?.description || null,
 metadata: row.metadata ?? {},
 updatedAt: row.updatedAt,
 }
}

async function collectionHandlesByProduct(productIds: string[]): Promise<Map<string, string[]>> {
 const map = new Map<string, string[]>()
 if (productIds.length === 0) return map
 const db = getDb()
 const rows = await db
 .select({ productId: productCollections.productId, handle: collections.handle })
 .from(productCollections)
 .innerJoin(collections, eq(collections.id, productCollections.collectionId))
 .where(and(inArray(productCollections.productId, productIds), eq(collections.isActive, true)))
 for (const row of rows) {
 const list = map.get(row.productId) ?? []
 list.push(row.handle)
 map.set(row.productId, list)
 }
 return map
}

async function variantsByProduct(productIds: string[]): Promise<Map<string, VariantRow[]>> {
 const map = new Map<string, VariantRow[]>()
 if (productIds.length === 0) return map
 const rows = await getDb()
 .select()
 .from(productVariants)
 .where(inArray(productVariants.productId, productIds))
 .orderBy(asc(productVariants.rank))
 for (const row of rows) {
 const list = map.get(row.productId) ?? []
 list.push(row)
 map.set(row.productId, list)
 }
 return map
}

function clampLimit(value: number | undefined, fallback: number): number {
 if (!value || value < 1) return fallback
 return Math.min(value, PAGE_LIMIT_MAX)
}

export async function listStoreProducts(opts: {
 category?: string
 collection?: string
 search?: string
 page?: number
 limit?: number
}) {
 const db = getDb()
 const page = Math.max(1, opts.page ?? 1)
 const limit = clampLimit(opts.limit, 24)
 const categoryId = opts.category
 ? db.select({ id: categories.id }).from(categories).where(eq(categories.handle, opts.category))
 : undefined
 const collectionProductIds = opts.collection
 ? db
 .select({ productId: productCollections.productId })
 .from(productCollections)
 .innerJoin(collections, eq(collections.id, productCollections.collectionId))
 .where(and(eq(collections.handle, opts.collection), eq(collections.isActive, true)))
 : undefined
 const term = opts.search?.trim()
 const where = and(
 publishedWhere(),
 categoryId ? inArray(products.categoryId, categoryId) : undefined,
 collectionProductIds ? inArray(products.id, collectionProductIds) : undefined,
 term ? or(ilike(products.title, `%${term}%`), ilike(products.shortDescription, `%${term}%`)) : undefined,
 )
 const [rows, counted] = await Promise.all([
 db
 .select()
 .from(products)
 .where(where)
 .orderBy(desc(products.updatedAt))
 .limit(limit)
 .offset((page - 1) * limit),
 db.select({ value: sql<number>`count(*)::int` }).from(products).where(where),
 ])
 const ids = rows.map((row) => row.id)
 const [handles, categoryRows, variants] = await Promise.all([
 collectionHandlesByProduct(ids),
 db.select().from(categories),
 variantsByProduct(ids),
 ])
 const categoryById = new Map(categoryRows.map((row) => [row.id, row]))
 const currency = await getStoreCurrencyCode()
 return {
 items: rows.map((row) =>
 toProduct(
 row,
 row.categoryId ? categoryById.get(row.categoryId) ?? null : null,
 handles.get(row.id) ?? [],
 variants.get(row.id) ?? [],
 currency,
 ),
 ),
 count: counted[0]?.value ?? 0,
 page,
 limit,
 }
}

function relatedIdsOf(metadata: { relatedProductIds?: unknown } | null): string[] {
 const ids = metadata?.relatedProductIds
 return Array.isArray(ids) ? ids.filter((id): id is string => typeof id === "string") : []
}

/** The products an admin attached in the panel, in the order they were added. */
async function relatedProducts(ids: string[], currency: string) {
 if (ids.length === 0) return []
 const db = getDb()
 const rows = await db
 .select()
 .from(products)
 .where(and(publishedWhere(), inArray(products.id, ids)))
 const byId = new Map(rows.map((row) => [row.id, row]))
 const ordered = ids.flatMap((id) => byId.get(id) ?? [])
 const [handles, categoryRows, variants] = await Promise.all([
 collectionHandlesByProduct(ordered.map((row) => row.id)),
 db.select().from(categories).where(inArray(categories.id, ordered.flatMap((row) => row.categoryId ?? []))),
 variantsByProduct(ordered.map((row) => row.id)),
 ])
 const categoryById = new Map(categoryRows.map((row) => [row.id, row]))
 return ordered.map((row) =>
 toProduct(
 row,
 row.categoryId ? categoryById.get(row.categoryId) ?? null : null,
 handles.get(row.id) ?? [],
 variants.get(row.id) ?? [],
 currency,
 ),
 )
}

export async function getStoreProduct(handle: string) {
 const db = getDb()
 const [row] = await db
 .select()
 .from(products)
 .where(and(publishedWhere(), eq(products.handle, handle)))
 .limit(1)
 if (!row) return null
 const [handles, categoryRows, variants] = await Promise.all([
 collectionHandlesByProduct([row.id]),
 row.categoryId
 ? db.select().from(categories).where(eq(categories.id, row.categoryId))
 : Promise.resolve([]),
 variantsByProduct([row.id]),
 ])
 const currency = await getStoreCurrencyCode()
 const product = toProduct(row, categoryRows[0] ?? null, handles.get(row.id) ?? [], variants.get(row.id) ?? [], currency)
 return { ...product, related: await relatedProducts(relatedIdsOf(row.metadata), currency) }
}

export async function listStoreProductHandles(): Promise<string[]> {
 const db = getDb()
 const rows = await db
 .select({ handle: products.handle })
 .from(products)
 .where(publishedWhere())
 .orderBy(asc(products.title))
 return rows.map((row) => row.handle)
}

type CategoryNode = {
 id: string
 name: string
 handle: string
 description: string | null
 rank: number
 parent_category_id: string | null
 category_children: CategoryNode[]
}

export async function listStoreCategories(): Promise<CategoryNode[]> {
 const db = getDb()
 const rows = await db
 .select()
 .from(categories)
 .where(eq(categories.isActive, true))
 .orderBy(asc(categories.rank))
 const nodes = new Map<string, CategoryNode>(
 rows.map((row) => [
 row.id,
 { id: row.id, name: row.name, handle: row.handle, description: row.description, rank: row.rank, parent_category_id: row.parentId, category_children: [] },
 ]),
 )
 const roots: CategoryNode[] = []
 for (const row of rows) {
 const node = nodes.get(row.id)
 if (!node) continue
 const parent = row.parentId ? nodes.get(row.parentId) : undefined
 if (parent) parent.category_children.push(node)
 else roots.push(node)
 }
 return roots
}

export async function getStoreCategory(handle: string) {
 const tree = await listStoreCategories()
 const flat = tree.flatMap((node) => [node, ...node.category_children])
 const node = flat.find((entry) => entry.handle === handle)
 if (!node) return null
 return {
 id: node.id,
 handle: node.handle,
 name: node.name,
 description: null,
 ogImageUrl: null,
 parent_category: null,
 category_children: [],
 }
}

export async function getStoreCollection(handle: string, opts: { page?: number; limit?: number }) {
 const db = getDb()
 const [collection] = await db
 .select()
 .from(collections)
 .where(and(eq(collections.handle, handle), eq(collections.isActive, true)))
 .limit(1)
 if (!collection) return { title: null, products: [], count: 0, page: 1 }
 const data = await listStoreProducts({ collection: handle, page: opts.page, limit: opts.limit })
 return { title: collection.title, handle: collection.handle, products: data.items, count: data.count, page: data.page }
}
