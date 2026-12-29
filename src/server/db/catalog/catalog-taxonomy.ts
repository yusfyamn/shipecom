import { asc, eq, inArray } from "drizzle-orm"
import { galleryFirst } from "@/server/db/catalog/catalog-products-query"
import { getDb } from "@/server/db/drizzle"
import { categories, collections, productCollections, products } from "@/server/db/schema"

/** Category and collection writes for the panel. Reads live in catalog-store. */
export type CategoryInput = {
  name: string
  handle: string
  description: string | null
  parentId: string | null
  isActive: boolean
}

export const taxonomyStore = {
  async createCategory(input: Omit<CategoryInput, "isActive">) {
    const db = getDb()
    const id = `cat_${crypto.randomUUID().replace(/-/g, "").slice(0, 16)}`
    await db
      .insert(categories)
      .values({ id, name: input.name, handle: input.handle, description: input.description, parentId: input.parentId })
    return id
  },

  async updateCategory(id: string, input: CategoryInput) {
    await getDb()
      .update(categories)
      .set({
        name: input.name,
        handle: input.handle,
        description: input.description,
        parentId: input.parentId,
        isActive: input.isActive,
      })
      .where(eq(categories.id, id))
  },

  async setCategoryActive(id: string, isActive: boolean) {
    await getDb().update(categories).set({ isActive }).where(eq(categories.id, id))
  },

  /**
 * A product belongs to one category, so assigning it here takes it out of
 * whatever category it was in. Null puts it back to uncategorized.
 */
 async setProductCategory(productId: string, categoryId: string | null) {
 await getDb().update(products).set({ categoryId }).where(eq(products.id, productId))
 },

 /** Refuses while products or subcategories still point at the category. */
  async deleteCategory(id: string): Promise<boolean> {
    const db = getDb()
    const [productUse] = await db.select({ id: products.id }).from(products).where(eq(products.categoryId, id)).limit(1)
    const [childUse] = await db.select({ id: categories.id }).from(categories).where(eq(categories.parentId, id)).limit(1)
    if (productUse || childUse) return false
    await db.delete(categories).where(eq(categories.id, id))
    return true
  },

  async categoryHandleTaken(handle: string, exceptId?: string): Promise<boolean> {
    const db = getDb()
    const [row] = await db.select({ id: categories.id }).from(categories).where(eq(categories.handle, handle)).limit(1)
    return Boolean(row && row.id !== exceptId)
  },

  async collection(id: string) {
 const db = getDb()
 const [row] = await db.select().from(collections).where(eq(collections.id, id)).limit(1)
 return row ?? null
 },

 /** Products linked to a collection, in catalog title order. */
 async collectionProducts(id: string) {
 const db = getDb()
 const rows = await db
 .select({
 id: products.id,
 title: products.title,
 status: products.status,
 thumbnailUrl: products.metadata,
 })
 .from(productCollections)
 .innerJoin(products, eq(products.id, productCollections.productId))
 .where(eq(productCollections.collectionId, id))
 .orderBy(asc(products.title))
 return rows.map((row) => ({
 id: row.id,
 title: row.title,
 status: row.status,
 thumbnailUrl: galleryFirst(row.thumbnailUrl),
 }))
 },

 async createCollection(input: { title: string; handle: string }) {
    const db = getDb()
    const id = `col_${crypto.randomUUID().replace(/-/g, "").slice(0, 16)}`
    await db.insert(collections).values({ id, title: input.title, handle: input.handle })
    return id
  },

  async updateCollection(id: string, input: { title: string; handle: string; isActive: boolean }) {
    await getDb()
      .update(collections)
      .set({ title: input.title, handle: input.handle, isActive: input.isActive })
      .where(eq(collections.id, id))
  },

 async setCollectionActive(id: string, isActive: boolean) {
 await getDb().update(collections).set({ isActive }).where(eq(collections.id, id))
 },

 /** Replace the membership in one go. Products not listed are unlinked. */
 async setCollectionProducts(id: string, productIds: string[]) {
 const db = getDb()
 const unique = [...new Set(productIds)]
 await db.transaction(async (tx) => {
 await tx.delete(productCollections).where(eq(productCollections.collectionId, id))
 if (unique.length === 0) return
 const existing = await tx
 .select({ id: products.id })
 .from(products)
 .where(inArray(products.id, unique))
 if (existing.length === 0) return
 await tx
 .insert(productCollections)
 .values(existing.map((row) => ({ productId: row.id, collectionId: id })))
 })
 },

 /** Product links go with the collection; the products themselves stay. */
 async deleteCollection(id: string): Promise<void> {
    const db = getDb()
    await db.delete(productCollections).where(eq(productCollections.collectionId, id))
    await db.delete(collections).where(eq(collections.id, id))
  },

  async collectionHandleTaken(handle: string, exceptId?: string): Promise<boolean> {
    const db = getDb()
    const [row] = await db.select({ id: collections.id }).from(collections).where(eq(collections.handle, handle)).limit(1)
    return Boolean(row && row.id !== exceptId)
  },
}
