import { and, asc, eq, inArray, isNull, ne, sql } from "drizzle-orm"
import { getDb } from "@/server/db/drizzle"
import { countWhere, paging, search, type CatalogQuery } from "@/server/db/catalog/catalog-query"
import { archiveProductIds, galleryFirst, queryProducts } from "@/server/db/catalog/catalog-products-query"
import { campaignStats, queryCampaigns } from "@/server/db/catalog/catalog-campaign-query"
import {
 abandonedCartsByIds,
 markCartRemindersSent,
 queryAbandonedCarts,
 queryReviews,
 setReviewStatus,
} from "@/server/db/catalog/catalog-carts-reviews"
import { categories, collections, productCollections, productVariants, products } from "@/server/db/schema"
import { syncProductStock } from "@/server/db/storefront/storefront-stock"
import type { ProductMetadata } from "@/server/db/schema/metadata"

export type { CatalogQuery }

export type ProductInput = {
 title: string
 handle: string
 status: "published" | "draft"
 sku: string | null
 barcode: string | null
 description: string
 shortDescription: string
 brand: string
 priceAmountMinor: number
 compareAtAmountMinor: number | null
 stockQuantity: number
 categoryId: string | null
 collectionId: string | null
  metadata: ProductMetadata
  variants: ProductVariantInput[]
}

/** One purchasable version. An empty price falls back to the product's price. */
export type ProductVariantInput = {
  id: string
  options: { title: string; value: string }[]
  priceAmountMinor: number | null
  stockQuantity: number
}

export type ProductSearchHit = {
 id: string
 handle: string
 title: string
 sku: string | null
 thumbnailUrl: string | null
}

function newProductId(): string {
  return `prod_${crypto.randomUUID().replace(/-/g, "").slice(0, 12)}`
}

type VariantWriter = { insert: typeof getDb extends () => infer D ? D : never } extends never
  ? never
  : Pick<ReturnType<typeof getDb>, "insert">

// Allocate IDs before the transaction so metadata and stock rows share stable keys.
function prepareProduct(input: ProductInput) {
  const variants = input.variants.map(v => ({ ...v, id: v.id || "var_" + crypto.randomUUID() }))
  const variantOptions = Object.fromEntries(variants.map(v => [v.id, v.options.filter(o => o.value)]))
  return { ...input, variants, metadata: { ...input.metadata, variantOptions } }
}

async function writeVariants(
  tx: VariantWriter,
  productId: string,
  fallbackPrice: number,
  variants: ProductVariantInput[],
  at: string,
  previous: (typeof productVariants.$inferSelect)[] = [],
): Promise<void> {
  if (variants.length === 0) return
  const original = new Map(previous.map(v => [v.id, v]))
  await tx.insert(productVariants).values(
    variants.map((variant, rank) => ({
      sku: original.get(variant.id)?.sku,
      imageUrl: original.get(variant.id)?.imageUrl,
      compareAtAmountMinor: original.get(variant.id)?.compareAtAmountMinor,
      id: variant.id,
      productId,
      title: variant.options.map(o => o.value).filter(Boolean).join(" / "),
      priceAmountMinor: variant.priceAmountMinor ?? fallbackPrice,
      stockQuantity: variant.stockQuantity,
      rank,
      createdAt: original.get(variant.id)?.createdAt ?? at,
      updatedAt: at,
    })),
  )
}

export const catalogStore = {
  async product(id: string) {
    const db = getDb()
    const [row] = await db.select().from(products).where(eq(products.id, id)).limit(1)
    return row ?? null
  },

  async productVariants(productId: string) {
    return getDb()
      .select()
      .from(productVariants)
      .where(eq(productVariants.productId, productId))
      .orderBy(asc(productVariants.rank))
  },

 async categoryOptions() {
 const db = getDb()
 return db
 .select({ id: categories.id, name: categories.name, parentId: categories.parentId })
 .from(categories)
 .orderBy(asc(categories.rank), asc(categories.name))
 },

 async collectionOptions() {
 const db = getDb()
 return db
 .select({ id: collections.id, title: collections.title, handle: collections.handle })
 .from(collections)
 .orderBy(asc(collections.rank), asc(collections.title))
 },

 /** The one collection a product belongs to, or null. */
 async productCollectionId(productId: string) {
 const db = getDb()
 const [row] = await db
 .select({ collectionId: productCollections.collectionId })
 .from(productCollections)
 .where(eq(productCollections.productId, productId))
 .limit(1)
 return row?.collectionId ?? null
 },

 async createProduct(input: ProductInput) {
 const db = getDb()
 const id = newProductId()
 const at = new Date().toISOString()
    const { collectionId, variants, ...row } = prepareProduct(input)
    await db.transaction(async (tx) => {
      await tx.insert(products).values({ id, ...row, createdAt: at, updatedAt: at })
      if (collectionId) {
        await tx.insert(productCollections).values({ productId: id, collectionId })
      }
 await writeVariants(tx, id, row.priceAmountMinor, variants, at)
 await syncProductStock(tx, id, at)
 })
 return id
 },

 async updateProduct(id: string, input: ProductInput) {
 const db = getDb()
    const { collectionId, variants, ...row } = prepareProduct(input)
    const at = new Date().toISOString()
    const updated = await db.transaction(async (tx) => {
      const saved = await tx
        .update(products)
        .set({ ...row, updatedAt: at })
        .where(eq(products.id, id))
        .returning({ id: products.id })
      if (saved.length === 0) return false
      await tx.delete(productCollections).where(eq(productCollections.productId, id))
      if (collectionId) {
        await tx.insert(productCollections).values({ productId: id, collectionId })
      }
 const previous = await tx.delete(productVariants).where(eq(productVariants.productId, id)).returning()
 await writeVariants(tx, id, row.priceAmountMinor, variants, at, previous)
 await syncProductStock(tx, id, at)
 return true
    })
 return updated
 },

 async setProductStatus(id: string, status: "published" | "draft") {
 const db = getDb()
 const updated = await db
 .update(products)
 .set({ status, updatedAt: new Date().toISOString() })
 .where(and(eq(products.id, id), isNull(products.archivedAt)))
 .returning({ id: products.id })
 return updated.length > 0
 },

 /** Hide from the storefront without deleting the row. */
 archiveProducts(ids: string[]) {
 return archiveProductIds(ids)
 },

 archiveProduct(id: string) {
 return archiveProductIds([id]).then((count) => count > 0)
 },

 /** Title, handle or SKU lookup for the variant and related-product pickers. */
 async searchProducts(q: string, excludeId?: string): Promise<ProductSearchHit[]> {
 const db = getDb()
 const term = q.trim()
 if (!term) return []
 const rows = await db
 .select({
 id: products.id,
 handle: products.handle,
 title: products.title,
 sku: products.sku,
 metadata: products.metadata,
 })
 .from(products)
 .where(
 and(
 isNull(products.archivedAt),
 excludeId ? ne(products.id, excludeId) : undefined,
 search([products.title, products.handle, products.sku], term),
 ),
 )
 .orderBy(asc(products.title))
 .limit(10)
 return rows.map((row) => ({
 id: row.id,
 handle: row.handle,
 title: row.title,
 sku: row.sku,
 thumbnailUrl: galleryFirst(row.metadata),
 }))
 },

 async productsByIds(ids: string[]): Promise<ProductSearchHit[]> {
 if (ids.length === 0) return []
 const db = getDb()
 const rows = await db
 .select({
 id: products.id,
 handle: products.handle,
 title: products.title,
 sku: products.sku,
 metadata: products.metadata,
 })
 .from(products)
 .where(inArray(products.id, ids))
 return rows.map((row) => ({
 id: row.id,
 handle: row.handle,
 title: row.title,
 sku: row.sku,
 thumbnailUrl: galleryFirst(row.metadata),
 }))
 },

 products: queryProducts,

  async collections(query: CatalogQuery) {
    const db = getDb()
    const where = and(
      query.status === "active" ? eq(collections.isActive, true) : undefined,
      query.status === "inactive" ? eq(collections.isActive, false) : undefined,
      search([collections.title, collections.handle], query.q),
    )
    const productCount = sql<number>`(select count(*)::int from ${productCollections} where ${productCollections.collectionId} = ${collections.id})`
    const [rows, value] = await Promise.all([
      db
        .select({
          id: collections.id,
          title: collections.title,
          handle: collections.handle,
          isActive: collections.isActive,
          productCount,
        })
        .from(collections)
        .where(where)
        .orderBy(asc(collections.rank), asc(collections.title))
        .limit(paging(query).limit)
        .offset(paging(query).offset),
      countWhere(collections, where),
    ])
    const base = process.env.STOREFRONT_URL?.trim().replace(/\/$/, "") || "http://127.0.0.1:4322"
    return {
      rows: rows.map((row) => ({
        ...row,
        storefrontUrl: `${base}/collection/${encodeURIComponent(row.handle)}`,
      })),
      total: value,
    }
  },

 abandonedCartsByIds,
 markCartRemindersSent,
 abandonedCarts: queryAbandonedCarts,
 setReviewStatus,
 reviews: queryReviews,

 campaigns: queryCampaigns,
 campaignStats,
 }

