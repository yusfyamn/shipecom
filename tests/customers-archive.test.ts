/**
 * The customer archive split, run against Postgres. A `cust_*` id is archived
 * on the customer row and `customer_archives` refuses it; an email and a
 * `guest:*` key, which have no customer row, are archived only in
 * `customer_archives`. One id never lands in both.
 *
 * Uses the disposable test DB (see CONTRIBUTING.md). Each test writes rows
 * under its own ids and deletes them, so it never touches demo data.
 *
 * Run: npm run test
 */
import assert from "node:assert/strict"
import { after, before, describe, it } from "node:test"
import { eq, inArray } from "drizzle-orm"
import { closeDb, getDb } from "./database"
import { archiveAggregate } from "@/server/db/customer-archives"
import { customerArchives, customers } from "@/server/db/schema"

const db = getDb()
const stamp = new Date().toISOString()
const tag = `arc_${Date.now().toString(36)}`
const customerId = `cust_${tag}`
const emailKey = `${tag}@example.com`
const guestKey = `guest:${tag}`

before(async () => {
 await db.insert(customers).values({
 id: customerId,
 email: emailKey,
 firstName: "Archive",
 lastName: "Test",
 createdAt: stamp,
 updatedAt: stamp,
 })
})

after(async () => {
 await db.delete(customerArchives).where(inArray(customerArchives.aggregateId, [customerId, emailKey, guestKey]))
 await db.delete(customers).where(eq(customers.id, customerId))
})
after(closeDb)

async function archivedKeys(): Promise<string[]> {
 const rows = await db
 .select({ aggregateId: customerArchives.aggregateId })
 .from(customerArchives)
 .where(inArray(customerArchives.aggregateId, [customerId, emailKey, guestKey]))
 return rows.map((row) => row.aggregateId)
}

describe("customer archives", () => {
 it("archives a real customer on the row, never in customer_archives", async () => {
 await archiveAggregate(customerId, stamp)
 const [row] = await db
 .select({ archivedAt: customers.archivedAt })
 .from(customers)
 .where(eq(customers.id, customerId))
 // Postgres returns its own timestamp text, so compare the instant, not the string.
 assert.equal(row?.archivedAt != null && new Date(row.archivedAt).getTime(), new Date(stamp).getTime())
 assert.deepEqual(await archivedKeys(), [])
 })

 it("refuses a cust_* id written straight into customer_archives", async () => {
 await assert.rejects(
 db.insert(customerArchives).values({ aggregateId: customerId, archivedAt: stamp }),
 )
 assert.deepEqual(await archivedKeys(), [])
 })

 it("archives an email and a guest key only in customer_archives", async () => {
 await archiveAggregate(emailKey, stamp)
 await archiveAggregate(guestKey, stamp)
 assert.deepEqual((await archivedKeys()).sort(), [emailKey, guestKey].sort())
 })
})
