/**
 * Checkout refuses to sell when it cannot take payment. With no provider key
 * nothing is written. With a key but no session, the order that was just
 * reserved is cancelled and its stock comes back.
 *
 * Uses the disposable test DB (see CONTRIBUTING.md). Rows use their own ids.
 *
 * Run: npm run test
 */
import assert from "node:assert/strict"
import { after, before, describe, it } from "node:test"
import { eq, inArray } from "drizzle-orm"
import { closeDb, getDb } from "./database"
import { orderItems, orders, paymentAttempts, productVariants, products } from "@/server/db/schema"
import { startCheckout } from "@/server/db/storefront/storefront-checkout"

const db = getDb()
const stamp = new Date().toISOString()
const tag = `p_${Date.now().toString(36)}`
const productId = `prod_${tag}`
const variantId = `var_${tag}`
const address = { firstName: "Test", lastName: "Buyer", email: `${tag}@example.com`, city: "Austin" }

async function variantStock(): Promise<number> {
 const [variant] = await db
 .select({ stockQuantity: productVariants.stockQuantity })
 .from(productVariants)
 .where(eq(productVariants.id, variantId))
 return variant?.stockQuantity ?? -1
}

before(async () => {
 await db.insert(products).values({
 id: productId,
 title: "Payment gate tee",
 handle: `payment-gate-${tag}`,
 status: "published",
 priceAmountMinor: 4_200,
 stockQuantity: 100,
 createdAt: stamp,
 updatedAt: stamp,
 })
 await db.insert(productVariants).values({
 id: variantId,
 productId,
 title: "Black / M",
 priceAmountMinor: 4_200,
 stockQuantity: 100,
 createdAt: stamp,
 updatedAt: stamp,
 })
})

after(async () => {
 const placed = await db.select({ id: orders.id }).from(orders).where(eq(orders.customerEmail, address.email))
 const ids = placed.map((row) => row.id)
 if (ids.length > 0) {
 await db.delete(orderItems).where(inArray(orderItems.orderId, ids))
 await db.delete(paymentAttempts).where(inArray(paymentAttempts.orderId, ids))
 await db.delete(orders).where(inArray(orders.id, ids))
 }
 await db.delete(productVariants).where(eq(productVariants.id, variantId))
 await db.delete(products).where(eq(products.id, productId))
})
after(closeDb)

describe("checkout without a payment session", () => {
 it("writes nothing when no payment provider is configured", async () => {
 delete process.env.STRIPE_SECRET_KEY
 const before = await variantStock()
 const result = await startCheckout({ items: [{ variantId, quantity: 1 }], address })
 assert.equal(result.ok, false)
 const rows = await db.select({ id: orders.id }).from(orders).where(eq(orders.customerEmail, address.email))
 assert.equal(rows.length, 0)
 assert.equal(await variantStock(), before)
 })

 it("cancels the order and returns its stock when payment cannot start", async () => {
 process.env.STRIPE_SECRET_KEY = "sk_test"
 delete process.env.PAYMENT_SKIP_SESSION
 const realFetch = globalThis.fetch
 globalThis.fetch = (async () => new Response("no", { status: 500 })) as typeof fetch
 try {
 const before = await variantStock()
 const result = await startCheckout({ items: [{ variantId, quantity: 2 }], address })
 assert.equal(result.ok, false)
 assert.equal(await variantStock(), before)
 const rows = await db.select({ status: orders.status }).from(orders).where(eq(orders.customerEmail, address.email))
 assert.equal(rows.at(-1)?.status, "cancelled")
 } finally {
 globalThis.fetch = realFetch
 }
 })
})
