/**
 * A storefront session is stored as a hash, so a leaked row cannot be replayed
 * to sign back in. Split out of `checkout.test.ts` to stay under the line cap.
 *
 * Uses the disposable test DB (see CONTRIBUTING.md). Writes one customer under
 * its own email and deletes it, so it never touches demo data.
 *
 * Run: npm run test
 */
import assert from "node:assert/strict"
import { after, describe, it } from "node:test"
import { eq } from "drizzle-orm"
import { hashSessionToken } from "@/server/auth/token"
import { closeDb, getDb } from "./database"
import { customerSessions, customers } from "@/server/db/schema"
import { loginCustomer, logoutCustomer, registerCustomer } from "@/server/db/storefront/account/auth"

const db = getDb()
const tag = `t_${Date.now().toString(36)}`
const email = `${tag}@shopper.example`

after(async () => {
 const shoppers = await db.select({ id: customers.id }).from(customers).where(eq(customers.email, email))
 if (shoppers.length > 0) {
 await db.delete(customerSessions).where(eq(customerSessions.customerId, shoppers[0].id))
 await db.delete(customers).where(eq(customers.email, email))
 }
})
after(closeDb)

describe("customer sessions", () => {
 const password = "correct horse battery"

 it("stores only the hash, and the hash alone cannot sign back in", async () => {
 const registered = await registerCustomer({ email, password, firstName: "Session", lastName: "Test", phone: "" })
 assert.equal(registered.ok, true)
 if (!registered.ok) return

 const [row] = await db
 .select({ token: customerSessions.token })
 .from(customerSessions)
 .where(eq(customerSessions.customerId, registered.value.customer.id))
 assert.ok(row)
 assert.equal(row.token, hashSessionToken(registered.value.token))
 assert.notEqual(row.token, registered.value.token)

 const loggedIn = await loginCustomer({ email: email.toUpperCase(), password })
 assert.equal(loggedIn.ok, true)
 const again = await registerCustomer({
 email: email.toUpperCase(),
 password,
 firstName: "Session",
 lastName: "Test",
 phone: "",
 })
 assert.equal(again.ok, false)
 if (!loggedIn.ok) return
 await logoutCustomer(loggedIn.value.token)

 const [gone] = await db
 .select({ token: customerSessions.token })
 .from(customerSessions)
 .where(eq(customerSessions.token, hashSessionToken(loggedIn.value.token)))
 assert.equal(gone, undefined)
 })
})
