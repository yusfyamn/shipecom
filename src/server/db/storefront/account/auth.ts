import { and, eq, isNull, sql } from "drizzle-orm"
import { hashPassword, verifyPassword } from "@/server/auth/password"
import { hashSessionToken, newSessionToken } from "@/server/auth/token"
import { getDb } from "@/server/db/drizzle"
import { customerSessions, customers } from "@/server/db/schema"
import { clean, customerId, emailOf, fail, MIN_PASSWORD, now, toCustomer, type AccountCustomer, type Result } from "@/server/db/storefront/account/shared"

export async function customerFromToken(token: string | null): Promise<AccountCustomer | null> {
 if (!token) return null
 const db = getDb()
 const [row] = await db
 .select({
 id: customers.id,
 email: customers.email,
 firstName: customers.firstName,
 lastName: customers.lastName,
 phone: customers.phone,
 marketingOptIn: customers.marketingOptIn,
 expiresAt: customerSessions.expiresAt,
 })
 .from(customerSessions)
 .innerJoin(customers, eq(customers.id, customerSessions.customerId))
 .where(and(eq(customerSessions.token, hashSessionToken(token)), isNull(customers.archivedAt)))
 .limit(1)
 if (!row || row.expiresAt <= now()) return null
 return toCustomer(row)
}

export async function registerCustomer(input: {
 email: unknown
 password: unknown
 firstName: unknown
 lastName: unknown
 phone: unknown
}): Promise<Result<{ customer: AccountCustomer; token: string }>> {
 const email = emailOf(input.email)
 const password = typeof input.password === "string" ? input.password : ""
 const firstName = clean(input.firstName, 80)
 const lastName = clean(input.lastName, 80)
 if (!email.includes("@")) return fail("Enter a valid email.")
 if (password.length < MIN_PASSWORD) return fail("Password must be at least 8 characters.")
 if (!firstName || !lastName) return fail("A first and last name are required.")

 const db = getDb()
 const [existing] = await db
 .select({ id: customers.id, archivedAt: customers.archivedAt })
 .from(customers)
 .where(sql`lower(${customers.email}) = ${email}`)
 .limit(1)
 if (existing && !existing.archivedAt) {
 return fail("An account with this email already exists.", 409)
 }

 const stamp = now()
 const id = existing?.id ?? customerId()
 const passwordHash = await hashPassword(password)
 const row = {
 email,
 firstName,
 lastName,
 phone: clean(input.phone, 40) || null,
 hasPassword: true,
 passwordHash,
 updatedAt: stamp,
 archivedAt: null,
 }
 if (existing) {
 await db.update(customers).set(row).where(eq(customers.id, id))
 } else {
 await db.insert(customers).values({ id, ...row, marketingOptIn: false, createdAt: stamp })
 }
 const token = await openSession(id)
 const customer = await customerFromToken(token)
 if (!customer) return fail("Could not start the session.", 500)
 return { ok: true, value: { customer, token } }
}

export async function loginCustomer(input: {
 email: unknown
 password: unknown
}): Promise<Result<{ customer: AccountCustomer; token: string }>> {
 const email = emailOf(input.email)
 const password = typeof input.password === "string" ? input.password : ""
 if (!email || !password) return fail("Email and password are required.", 401)

 const db = getDb()
 const [row] = await db
 .select({
 id: customers.id,
 passwordHash: customers.passwordHash,
 archivedAt: customers.archivedAt,
 })
 .from(customers)
 .where(sql`lower(${customers.email}) = ${email}`)
 .limit(1)
 if (!row || row.archivedAt || !row.passwordHash) return fail("Email or password is incorrect.", 401)
 if (!(await verifyPassword(password, row.passwordHash))) {
 return fail("Email or password is incorrect.", 401)
 }
 const token = await openSession(row.id)
 const customer = await customerFromToken(token)
 if (!customer) return fail("Could not start the session.", 500)
 return { ok: true, value: { customer, token } }
}

export async function logoutCustomer(token: string | null): Promise<void> {
 if (!token) return
 await getDb().delete(customerSessions).where(eq(customerSessions.token, hashSessionToken(token)))
}

export async function updateProfile(
 token: string | null,
 input: { firstName: unknown; lastName: unknown; phone: unknown },
): Promise<Result<AccountCustomer>> {
 const customer = await customerFromToken(token)
 if (!customer) return fail("Sign in required.", 401)
 const firstName = clean(input.firstName, 80)
 const lastName = clean(input.lastName, 80)
 if (!firstName || !lastName) return fail("A first and last name are required.")
 await getDb()
 .update(customers)
 .set({
 firstName,
 lastName,
 phone: clean(input.phone, 40) || null,
 updatedAt: now(),
 })
 .where(eq(customers.id, customer.id))
 return { ok: true, value: { ...customer, firstName, lastName, phone: clean(input.phone, 40) || null } }
}

export async function changePassword(
 token: string | null,
 input: { oldPassword: unknown; newPassword: unknown },
): Promise<Result<true>> {
 const customer = await customerFromToken(token)
 if (!customer) return fail("Sign in required.", 401)
 const next = typeof input.newPassword === "string" ? input.newPassword : ""
 if (next.length < MIN_PASSWORD) return fail("Password must be at least 8 characters.")

 const db = getDb()
 const [row] = await db
 .select({ passwordHash: customers.passwordHash })
 .from(customers)
 .where(eq(customers.id, customer.id))
 .limit(1)
 const old = typeof input.oldPassword === "string" ? input.oldPassword : ""
 if (!row?.passwordHash || !(await verifyPassword(old, row.passwordHash))) {
 return fail("Current password is incorrect.", 401)
 }
 await db
 .update(customers)
 .set({ passwordHash: await hashPassword(next), hasPassword: true, updatedAt: now() })
 .where(eq(customers.id, customer.id))
 return { ok: true, value: true }
}

async function openSession(id: string): Promise<string> {
 const token = newSessionToken()
 const stamp = now()
 await getDb().insert(customerSessions).values({
 token: hashSessionToken(token),
 customerId: id,
 expiresAt: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30).toISOString(),
 createdAt: stamp,
 })
 return token
}


