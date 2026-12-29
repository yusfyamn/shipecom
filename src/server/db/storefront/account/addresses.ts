import { and, desc, eq } from "drizzle-orm"
import { getDb } from "@/server/db/drizzle"
import { customerAddresses } from "@/server/db/schema"
import { customerFromToken } from "@/server/db/storefront/account/auth"
import { clean, fail, now, type AccountAddress, type Result } from "@/server/db/storefront/account/shared"

function toAddress(row: typeof customerAddresses.$inferSelect): AccountAddress {
 return {
 id: row.id,
 first_name: row.firstName,
 last_name: row.lastName,
 address_1: row.address1,
 address_2: row.address2,
 city: row.city,
 province: row.province,
 postal_code: row.postalCode,
 country_code: row.countryCode,
 phone: row.phone,
 is_default_shipping: row.isDefaultShipping,
 is_default_billing: false,
 }
}

export async function listAddresses(token: string | null): Promise<Result<AccountAddress[]>> {
 const customer = await customerFromToken(token)
 if (!customer) return fail("Sign in required.", 401)
 const rows = await getDb()
 .select()
 .from(customerAddresses)
 .where(eq(customerAddresses.customerId, customer.id))
 .orderBy(desc(customerAddresses.isDefaultShipping), desc(customerAddresses.createdAt))
 return { ok: true, value: rows.map(toAddress) }
}

function addressInput(input: Record<string, unknown>) {
 const firstName = clean(input.first_name, 80)
 const lastName = clean(input.last_name, 80)
 const address1 = clean(input.address_1, 200)
 const city = clean(input.city, 80)
 const countryCode = (clean(input.country_code, 2) || "US").toUpperCase()
 if (!firstName || !lastName || !address1 || !city) return null
 return {
 firstName,
 lastName,
 address1,
 address2: clean(input.address_2, 200) || null,
 city,
 province: clean(input.province, 80) || null,
 postalCode: clean(input.postal_code, 20) || null,
 countryCode,
 phone: clean(input.phone, 40) || null,
 }
}

export async function createAddress(
 token: string | null,
 input: Record<string, unknown>,
): Promise<Result<AccountAddress>> {
 const customer = await customerFromToken(token)
 if (!customer) return fail("Sign in required.", 401)
 const fields = addressInput(input)
 if (!fields) return fail("Name, street, and city are required.")

 const db = getDb()
 const existing = await db
 .select({ id: customerAddresses.id })
 .from(customerAddresses)
 .where(eq(customerAddresses.customerId, customer.id))
 .limit(1)
 const stamp = now()
 const id = `addr_${crypto.randomUUID().replace(/-/g, "").slice(0, 16)}`
 const [row] = await db
 .insert(customerAddresses)
 .values({
 id,
 customerId: customer.id,
 ...fields,
 isDefaultShipping: existing.length === 0,
 createdAt: stamp,
 updatedAt: stamp,
 })
 .returning()
 return { ok: true, value: toAddress(row) }
}

export async function updateAddress(
 token: string | null,
 addressId: string,
 input: Record<string, unknown>,
): Promise<Result<AccountAddress>> {
 const customer = await customerFromToken(token)
 if (!customer) return fail("Sign in required.", 401)
 const fields = addressInput(input)
 if (!fields) return fail("Name, street, and city are required.")
 const [row] = await getDb()
 .update(customerAddresses)
 .set({ ...fields, updatedAt: now() })
 .where(and(eq(customerAddresses.id, addressId), eq(customerAddresses.customerId, customer.id)))
 .returning()
 if (!row) return fail("Address not found.", 404)
 return { ok: true, value: toAddress(row) }
}

export async function deleteAddress(token: string | null, addressId: string): Promise<Result<true>> {
 const customer = await customerFromToken(token)
 if (!customer) return fail("Sign in required.", 401)
 const removed = await getDb()
 .delete(customerAddresses)
 .where(and(eq(customerAddresses.id, addressId), eq(customerAddresses.customerId, customer.id)))
 .returning({ id: customerAddresses.id })
 if (removed.length === 0) return fail("Address not found.", 404)
 return { ok: true, value: true }
}


