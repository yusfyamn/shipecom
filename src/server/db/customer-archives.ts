import { eq } from "drizzle-orm"
import { getDb } from "./drizzle"
import { customerArchives, customers } from "./schema"

/**
 * Hide a list row. `cust_*` is a real customer, so only `customers.archived_at` is written.
 * Email and `guest:*` rows have no customer record, so they live in `customer_archives`.
 * The two writes never happen together, and `customer_archives` refuses a
 * `cust_*` id outright, so a mistaken write cannot land in both stores.
 */
export async function archiveAggregate(aggregateId: string, at: string) {
 const db = getDb()
 if (aggregateId.startsWith("cust_")) {
 await db.update(customers).set({ archivedAt: at, updatedAt: at }).where(eq(customers.id, aggregateId))
 return
 }
 await db
 .insert(customerArchives)
 .values({ aggregateId, archivedAt: at })
 .onConflictDoUpdate({
 target: customerArchives.aggregateId,
 set: { archivedAt: at },
 })
}
