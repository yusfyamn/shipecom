import assert from "node:assert/strict"
import { after, test } from "node:test"
import { eq } from "drizzle-orm"
import { closeDb, getDb } from "./database"
import { createFirstOwner, demoOwnerEnabled } from "@/server/auth/owner"
import { verifyPassword } from "@/server/auth/password"
import { staff } from "@/server/db/schema"

after(closeDb)

test("demo is opt-in and a single initial owner replaces demo access", async () => {
 delete process.env.LOCAL_DEMO
 assert.equal(await demoOwnerEnabled(), false)
 process.env.LOCAL_DEMO = "true"
 assert.equal(await demoOwnerEnabled(), true)
 const email = "first@example.test"
 const password = "test-only-long-password"
 await assert.rejects(createFirstOwner(email, "short"), /15 characters/)
 try {
 const attempts = await Promise.allSettled([createFirstOwner(email, password), createFirstOwner(email, password)])
 assert.equal(attempts.filter(result => result.status === "fulfilled").length, 1)
 await assert.rejects(createFirstOwner("second@example.test", password), /already exists/)
 assert.equal(await demoOwnerEnabled(), false)
 const [owner] = await getDb().select().from(staff).where(eq(staff.email, email))
 assert.equal(owner.roleId, "owner")
 assert.ok(await verifyPassword(password, owner.passwordHash))
 } finally {
 await getDb().delete(staff).where(eq(staff.email, email))
 }
})
