/**
 * The flat shipping fee and a sale typed in by hand. Uses the disposable test DB (see CONTRIBUTING.md).
 * Each run uses its own ids and deletes them.
 */
import assert from "node:assert/strict"
import { after, before, describe, it } from "node:test"
import { eq } from "drizzle-orm"
import { majorToMinor, minorToMajor } from "@/config/currency"
import { closeDb, getDb } from "./database"
import { insertManualOrder } from "@/server/db/order-status"
import { orders, productVariants, products } from "@/server/db/schema"
import { getStoreSettings, updateStoreSettings } from "@/server/db/store-settings"
import { startCheckout } from "@/server/db/storefront/storefront-checkout"

const db = getDb()
const stamp = new Date().toISOString()
const tag = `h_${Date.now().toString(36)}`
const productId = `prod_${tag}`
const variantId = `var_${tag}`
const address = { firstName: "Test", lastName: "Buyer", email: `${tag}@example.com`, city: "Austin" }

async function variantStock(): Promise<number> {
 const [row] = await db
 .select({ stockQuantity: productVariants.stockQuantity })
 .from(productVariants)
 .where(eq(productVariants.id, variantId))
 return row?.stockQuantity ?? -1
}

before(async () => {
 process.env.STRIPE_SECRET_KEY = "sk_test"
 process.env.PAYMENT_SKIP_SESSION = "1"
 await db.insert(products).values({
 id: productId,
 title: "Hand sale tee",
 handle: `hand-sale-${tag}`,
 status: "published",
 priceAmountMinor: 5_000,
 stockQuantity: 20,
 createdAt: stamp,
 updatedAt: stamp,
 })
 await db.insert(productVariants).values({
 id: variantId,
 productId,
 title: "Black / M",
 priceAmountMinor: 4_200,
 stockQuantity: 20,
 createdAt: stamp,
 updatedAt: stamp,
 })
})

after(async () => {
 const placed = await db
 .select({ id: orders.id })
 .from(orders)
 .where(eq(orders.customerEmail, address.email))
 for (const row of placed) await db.delete(orders).where(eq(orders.id, row.id))
 const counter = await db
 .select({ id: orders.id })
 .from(orders)
 .where(eq(orders.customerEmail, `${tag}-counter@example.com`))
 for (const row of counter) await db.delete(orders).where(eq(orders.id, row.id))
 await db.delete(productVariants).where(eq(productVariants.id, variantId))
 await db.delete(products).where(eq(products.id, productId))
})
after(closeDb)

describe("flat shipping fee", () => {
 it("adds the store fee on top of the goods and copies it onto the order", async () => {
 const before = await getStoreSettings()
 const fee = majorToMinor("5", before.currency)
 try {
 await updateStoreSettings({ currency: before.currency, shippingFee: "5" })
 const result = await startCheckout({ items: [{ variantId, quantity: 1 }], address })
 assert.equal(result.ok, true)
 if (!result.ok) return
 assert.equal(result.totalAmount, 4_200 + fee)
 const [order] = await db.select().from(orders).where(eq(orders.id, result.orderId))
 assert.equal(order?.metadata?.shippingMinor, fee)
 } finally {
 await updateStoreSettings({
 currency: before.currency,
 shippingFee: minorToMajor(before.shippingAmountMinor, before.currency),
 })
 }
 })
})

describe("a sale typed in by hand", () => {
 it("takes stock for the variant it sells and records the database price", async () => {
 const before = await variantStock()
 const { row } = await insertManualOrder({
 customerName: "Counter",
 customerEmail: `${tag}-counter@example.com`,
 lines: [{ variantId, quantity: 2 }],
 })
 assert.equal(row.paymentStatus, "captured")
 assert.equal(row.status, "processing")
 assert.equal(row.totalAmountMinor, 8_400)
 assert.equal(await variantStock(), before - 2)
 })
})
