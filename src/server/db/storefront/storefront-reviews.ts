import { and, desc, eq, sql } from "drizzle-orm"
import { getDb } from "@/server/db/drizzle"
import { newId } from "@/server/db/ids"
import { products, reviews } from "@/server/db/schema"

function clampLimit(value: number | undefined, fallback: number): number {
  if (!value || value < 1) return fallback
  return Math.min(value, 60)
}

/** A new review waits for approval, so it never reaches the storefront on its own. */
export async function submitStoreReview(input: {
 productId: string
 name: string
 email: string
 rating: number
 content: string
}): Promise<{ ok: true } | { ok: false; error: string }> {
 const name = input.name.trim().slice(0, 120)
 const email = input.email.trim().toLowerCase().slice(0, 200)
 const content = input.content.trim().slice(0, 2000)
 const rating = Math.round(input.rating)
 if (!input.productId || !name || !email.includes("@") || !content) return { ok: false, error: "A name, email and review are required." }
 if (rating < 1 || rating > 5) return { ok: false, error: "Pick a rating between 1 and 5." }

 const db = getDb()
 const [product] = await db
 .select({ id: products.id, title: products.title })
 .from(products)
 .where(eq(products.id, input.productId))
 .limit(1)
 if (!product) return { ok: false, error: "This product is no longer available." }

 await db.insert(reviews).values({
 id: newId("rev"),
 productId: product.id,
 productTitle: product.title,
 customerName: name,
 customerEmail: email,
 rating,
 content,
 status: "pending",
 createdAt: new Date().toISOString(),
 })
 return { ok: true }
}

export async function listStoreReviews(productId: string, opts: { page?: number; limit?: number }) {
 const db = getDb()
 const page = Math.max(1, opts.page ?? 1)
 const limit = clampLimit(opts.limit, 10)
 const where = and(eq(reviews.productId, productId), eq(reviews.status, "approved"))
 const [rows, counted, average] = await Promise.all([
 db
 .select()
 .from(reviews)
 .where(where)
 .orderBy(desc(reviews.createdAt))
 .limit(limit)
 .offset((page - 1) * limit),
 db.select({ value: sql<number>`count(*)::int` }).from(reviews).where(where),
 db.select({ value: sql<number | null>`avg(${reviews.rating})` }).from(reviews).where(where),
 ])
 return {
 reviews: rows.map((row) => ({
 id: row.id,
 rating: row.rating,
 content: row.content ?? "",
 reviewerName: row.customerName,
 photoUrls: [],
 adminReply: null,
 createdAt: row.createdAt,
 })),
 count: counted[0]?.value ?? 0,
 avgRating: Number(average[0]?.value ?? 0),
 }
}
