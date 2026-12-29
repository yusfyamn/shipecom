/**
 * Storefront accounts. Passwords reuse the admin scrypt scheme. Sessions are
 * random tokens stored here and sent as an httpOnly cookie. The browser never
 * sees a password hash.
 */

export const MIN_PASSWORD = 8

export type AccountCustomer = {
 id: string
 email: string
 firstName: string | null
 lastName: string | null
 phone: string | null
 marketingOptIn: boolean
}

export type AccountAddress = {
 id: string
 first_name: string
 last_name: string
 address_1: string
 address_2: string | null
 city: string
 province: string | null
 postal_code: string | null
 country_code: string
 phone: string | null
 is_default_shipping: boolean
 is_default_billing: boolean
}

export type AccountOrder = {
 id: string
 display_id: number
 status: string
 payment_status: string
 created_at: string
 total: number
 subtotal: number | null
 shipping_total: number | null
 discount_total: number | null
 promo_discount_total: number | null
 bank_transfer_discount_total: null
 promo_code: string | null
 currency_code: string
 items: {
 id: string
 variant_id: string | null
 sku: string | null
 title: string
 quantity: number
 unit_price: number
 }[]
 shipping_address: {
 first_name: string | null
 last_name: string | null
 email: string | null
 phone: string | null
 address_1: string | null
 city: string | null
 province: string | null
 postal_code: string | null
 country_code: string
 } | null
 billing_address: null
 bank_transfer_status: null
 bank_transfer_reference: null
 bank_transfer_customer_notified_at: null
 bank_transfer_confirmed_at: null
 tracking_number: string | null
 cargo_company: string | null
 tracking_url: null
}

export type Result<T> = { ok: true; value: T } | { ok: false; error: string; status: number }

export function fail(error: string, status = 400): Result<never> {
 return { ok: false, error, status }
}

export function clean(value: unknown, max = 200): string {
 return typeof value === "string" ? value.trim().slice(0, max) : ""
}

export function emailOf(value: unknown): string {
 return clean(value, 200).toLowerCase()
}

export function customerId(): string {
 return `cust_${crypto.randomUUID().replace(/-/g, "").slice(0, 16)}`
}

export function now(): string {
 return new Date().toISOString()
}

function textOrNull(value: unknown): string | null {
 return typeof value === "string" && value.trim() ? value : null
}

export function shippingAddressOf(value: unknown) {
 if (!value || typeof value !== "object") return null
 const row = value as Record<string, unknown>
 return {
 first_name: textOrNull(row.first_name ?? row.firstName),
 last_name: textOrNull(row.last_name ?? row.lastName),
 email: textOrNull(row.email),
 phone: textOrNull(row.phone),
 address_1: textOrNull(row.address_1 ?? row.address1),
 city: textOrNull(row.city),
 province: textOrNull(row.province),
 postal_code: textOrNull(row.postal_code ?? row.postalCode),
 country_code: textOrNull(row.country_code ?? row.countryCode)?.toUpperCase() ?? "US",
 }
}

export function toCustomer(row: {
 id: string
 email: string | null
 firstName: string | null
 lastName: string | null
 phone: string | null
 marketingOptIn: boolean
}): AccountCustomer {
 return {
 id: row.id,
 email: row.email ?? "",
 firstName: row.firstName,
 lastName: row.lastName,
 phone: row.phone,
 marketingOptIn: row.marketingOptIn,
 }
}
