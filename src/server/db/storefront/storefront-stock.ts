import { sql } from "drizzle-orm"
import { getDb } from "@/server/db/drizzle"
import type { DbTx } from "@/server/db/tx"
import { orderItems, productVariants, products } from "@/server/db/schema"

/**
 * Thrown inside the checkout transaction when a line asks for more units than
 * are on hand. The transaction rolls back, so no pending order is left behind.
 */
export class StockShortError extends Error {}

/**
 * Move stock for every line that points at a product. A variant line moves
 * only the variant; the product count is rewritten afterwards as the sum of
 * its variants, so the panel total cannot drift from what the store sells. A
 * product with no variants is sold as itself and moves its own count. A line
 * typed in by hand has no product and is skipped.
 *
 * Selling (`-1`) refuses the whole order when any line is short, rather than
 * clamping the count to zero and recording a sale that had nothing to sell.
 * Giving stock back (`+1`) adds the units. Returns false only when a sale is
 * refused. Pass the open transaction so the move commits or rolls back with it.
 */
export async function takeStock(orderId: string, direction: -1 | 1, tx?: DbTx): Promise<boolean> {
 const db = tx ?? getDb()
 const items = await db
 .select({
 productId: orderItems.productId,
 variantId: orderItems.variantId,
 quantity: orderItems.quantity,
 })
 .from(orderItems)
 .where(sql`${orderItems.orderId} = ${orderId}`)
 const now = new Date().toISOString()
 for (const item of items) {
 const sold = direction === -1
 const moved = await move(db, item, sold ? -item.quantity : item.quantity, sold, now)
 if (!moved) return false
 }
 const productIds = [...new Set(items.map((item) => item.productId).filter((id): id is string => Boolean(id)))]
 for (const productId of productIds) await syncProductStock(db, productId, now)
 return true
}

/**
 * A product that has variants shows their sum. One that has none keeps the
 * count it was given, which is what the store sells it by.
 */
export async function syncProductStock(db: DbTx, productId: string, now: string): Promise<void> {
 const [sum] = await db
 .select({
 total: sql<number | null>`sum(${productVariants.stockQuantity})::int`,
 })
 .from(productVariants)
 .where(sql`${productVariants.productId} = ${productId}`)
 // No variant rows: the product is sold as itself, so its own count stands.
 if (sum?.total == null) return
 await db
 .update(products)
 .set({ stockQuantity: Number(sum.total), updatedAt: now })
 .where(sql`${products.id} = ${productId}`)
}

async function move(
 db: DbTx,
 item: { productId: string | null; variantId: string | null },
 delta: number,
 guard: boolean,
 now: string,
): Promise<boolean> {
 // A variant line moves only the variant. The product total is recomputed
 // once, after every line, so it is never counted twice.
 if (item.variantId) return apply(db, "variant", item.variantId, delta, guard, now)
 if (item.productId) return apply(db, "product", item.productId, delta, guard, now)
 return true
}

async function apply(
 db: DbTx,
 table: "variant" | "product",
 id: string,
 delta: number,
 guard: boolean,
 now: string,
): Promise<boolean> {
 const target = table === "variant" ? productVariants : products
 const [row] = await db
 .update(target)
 .set({ stockQuantity: sql`${target.stockQuantity} + ${delta}`, updatedAt: now })
 .where(
 guard
 ? sql`${target.id} = ${id} and ${target.stockQuantity} + ${delta} >= 0`
 : sql`${target.id} = ${id}`,
 )
 .returning({ id: target.id })
 return Boolean(row)
}
