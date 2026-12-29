import { and, asc, eq, isNull, sql } from "drizzle-orm"
import { getDb } from "@/server/db/drizzle"
import { galleryFirst } from "@/server/db/catalog/catalog-products-query"
import { categories, products } from "@/server/db/schema"

/** Category reads for the panel tree page and edit screen. Writes live in catalog-taxonomy. */
export const categoryReads = {
  /** Every category with its direct product counts — the tree page renders from this. */
  async tree() {
    const db = getDb()
    // Raw qualifier: inside the subquery Drizzle drops the outer table name.
    const direct = (status: string) =>
      sql<number>`(select count(*)::int from ${products} where ${products.categoryId} = "categories"."id" and ${products.status} = ${status} and ${products.archivedAt} is null)`
    return db
      .select({
        id: categories.id,
        name: categories.name,
        handle: categories.handle,
        description: categories.description,
        parentId: categories.parentId,
        isActive: categories.isActive,
        publishedCount: direct("published"),
        draftCount: direct("draft"),
      })
      .from(categories)
      .orderBy(asc(categories.rank), asc(categories.name))
  },

  /** One category for the edit page: itself, its children, and its products. */
  async detail(id: string) {
    const db = getDb()
    const [category] = await db.select().from(categories).where(eq(categories.id, id)).limit(1)
    if (!category) return null
    const [children, productRows] = await Promise.all([
      db
        .select({ id: categories.id, name: categories.name, handle: categories.handle, isActive: categories.isActive })
        .from(categories)
        .where(eq(categories.parentId, id))
        .orderBy(asc(categories.rank), asc(categories.name)),
      db
        .select({ id: products.id, title: products.title, status: products.status, metadata: products.metadata })
        .from(products)
        .where(and(eq(products.categoryId, id), isNull(products.archivedAt)))
        .orderBy(asc(products.title)),
    ])
    return {
      category,
      children,
      products: productRows.map((row) => ({ id: row.id, title: row.title, status: row.status, thumbnailUrl: galleryFirst(row.metadata) })),
    }
  },
}
