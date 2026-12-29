import { and, desc, inArray, isNull, sql } from "drizzle-orm"
import { getDb } from "@/server/db/drizzle"
import { orderItems, orders } from "@/server/db/schema"
import { customerFromToken } from "@/server/db/storefront/account/auth"
import { fail, shippingAddressOf, type AccountOrder, type Result } from "@/server/db/storefront/account/shared"

export async function listOrders(token: string | null): Promise<Result<AccountOrder[]>> {
 const customer = await customerFromToken(token)
 if (!customer) return fail("Sign in required.", 401)
 const db = getDb()
 const rows = await db
 .select()
 .from(orders)
 .where(and(sql`lower(${orders.customerEmail}) = ${customer.email}`, isNull(orders.archivedAt)))
 .orderBy(desc(orders.createdAt))
 .limit(50)
 if (rows.length === 0) return { ok: true, value: [] }

 const items = await db
 .select()
 .from(orderItems)
 .where(inArray(orderItems.orderId, rows.map((row) => row.id)))
 const byOrder = new Map<string, AccountOrder["items"]>()
 for (const item of items) {
 const list = byOrder.get(item.orderId) ?? []
 list.push({
 id: item.id,
 variant_id: null,
 sku: item.sku,
 title: item.name ?? "",
 quantity: item.quantity,
 unit_price: item.unitAmountMinor ?? 0,
 })
 byOrder.set(item.orderId, list)
 }

 return {
 ok: true,
 value: rows.map((row) => {
 const meta = row.metadata ?? {}
 const discountMinor = typeof meta.discountMinor === "number" ? meta.discountMinor : null
 return {
 id: row.id,
 display_id: row.displayId,
 status: row.status,
 payment_status: row.paymentStatus,
 created_at: row.createdAt,
 total: row.totalAmountMinor,
 subtotal: row.totalAmountMinor + (discountMinor ?? 0),
 shipping_total: null,
 discount_total: discountMinor,
 promo_discount_total: discountMinor,
 bank_transfer_discount_total: null,
 promo_code: meta.promoCode ?? null,
 currency_code: row.currencyCode,
 items: byOrder.get(row.id) ?? [],
 shipping_address: shippingAddressOf(meta.address),
 billing_address: null,
 bank_transfer_status: null,
 bank_transfer_reference: null,
 bank_transfer_customer_notified_at: null,
 bank_transfer_confirmed_at: null,
 tracking_number: row.trackingNumber,
 cargo_company: row.cargoCompany,
 tracking_url: null,
 }
 }),
 }
}


