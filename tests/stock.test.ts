/**
 * The two stock paths checkout.test.ts does not reach, run against Postgres.
 * A product with no variants is sold from its own count, and refunding a
 * captured order returns both the stock and the campaign redemption, once.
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
import { campaigns, orderItems, orders, paymentAttempts, productVariants, products } from "@/server/db/schema"
import { planStatusEffects, applyStatusEffects } from "@/server/db/order-status"
import { captureCheckout, startCheckout } from "@/server/db/storefront/storefront-checkout"
import { getStoreCurrencyCode } from "@/server/db/store-settings"

const db = getDb()
const stamp = new Date().toISOString()
const tag = `s_${Date.now().toString(36)}`
const productId = `prod_${tag}`
const variantId = `var_${tag}`
const campaignId = `cmp_${tag}`
const campaignCode = tag.toUpperCase()

const address = { firstName: "Test", lastName: "Buyer", email: `${tag}@example.com`, city: "Austin" }

async function variantStock(): Promise<number> {
 const [variant] = await db
 .select({ stockQuantity: productVariants.stockQuantity })
 .from(productVariants)
 .where(eq(productVariants.id, variantId))
 return variant?.stockQuantity ?? -1
}

before(async () => {
 process.env.STRIPE_SECRET_KEY = "sk_test"
 process.env.PAYMENT_SKIP_SESSION = "1"
 await db.insert(products).values({
 id: productId,
 title: "Stock test tee",
 handle: `stock-test-${tag}`,
 status: "published",
 priceAmountMinor: 5_000,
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
 await db.insert(campaigns).values({
 id: campaignId,
 code: campaignCode,
 name: "Stock test",
 status: "active",
 application: "code",
 method: "fixed",
 value: 500,
 usageCount: 0,
 usageLimit: 5,
 createdAt: stamp,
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
 await db.delete(campaigns).where(eq(campaigns.id, campaignId))
 await db.delete(productVariants).where(eq(productVariants.id, variantId))
 await db.delete(products).where(eq(products.id, productId))
})
after(closeDb)

describe("a product with no variants", () => {
 it("sells the product's own count instead of a variant", async () => {
 const plainId = `prod_${tag}_plain`
 await db.insert(products).values({
 id: plainId,
 title: "Stock test cap",
 handle: `stock-test-cap-${tag}`,
 status: "published",
 priceAmountMinor: 1_500,
 stockQuantity: 7,
 createdAt: stamp,
 updatedAt: stamp,
 })
 try {
 const started = await startCheckout({ items: [{ variantId: plainId, quantity: 3 }], address })
 assert.equal(started.ok, true)
 const [row] = await db
 .select({ stockQuantity: products.stockQuantity })
 .from(products)
 .where(eq(products.id, plainId))
 // Nothing to sum, so the product's own count is what moved.
 assert.equal(row?.stockQuantity, 4)
 } finally {
 const lines = await db.select({ orderId: orderItems.orderId }).from(orderItems).where(eq(orderItems.productId, plainId))
 const ids = lines.map((row) => row.orderId)
 if (ids.length > 0) {
 await db.delete(orderItems).where(inArray(orderItems.orderId, ids))
 await db.delete(paymentAttempts).where(inArray(paymentAttempts.orderId, ids))
 await db.delete(orders).where(inArray(orders.id, ids))
 }
 await db.delete(products).where(eq(products.id, plainId))
 }
 })
})

describe("refunding a captured order", () => {
 it("returns the stock and the redemption once, and a second refund adds nothing", async () => {
 const before = await variantStock()
 const started = await startCheckout({ items: [{ variantId, quantity: 2 }], address, promoCode: campaignCode })
 assert.equal(started.ok, true)
 if (!started.ok) return
 const storeCurrency = await getStoreCurrencyCode()
 assert.equal(
 await captureCheckout(started.orderId, `cs_${tag}_refund`, { amountMinor: started.totalAmount, currency: storeCurrency }),
 true,
 )
 assert.equal(await variantStock(), before - 2)

 const now = new Date().toISOString()
 const effects = await planStatusEffects(started.orderId, "refunded", now, "test")
 assert.equal(effects.restoresStock, true)
 assert.equal(effects.returnsRedemption, true)

 // A thrown write rolls the stock and the redemption back with the order, so a
 // retry cannot return either a second time. The panel's setStatus does this
 // in one transaction; here the same two writes share one, and it is thrown
 // before the refund below has returned anything.
 await assert.rejects(
 db.transaction(async (tx) => {
 await applyStatusEffects(started.orderId, effects, tx)
 await tx.update(orders).set({ status: "refunded" }).where(eq(orders.id, started.orderId))
 throw new Error("crash between the stock and the order")
 }),
 )
 assert.equal(await variantStock(), before - 2)
 const [held] = await db.select({ usageCount: campaigns.usageCount }).from(campaigns).where(eq(campaigns.id, campaignId))
 assert.equal(held?.usageCount, 1)
 const [unchanged] = await db.select({ status: orders.status }).from(orders).where(eq(orders.id, started.orderId))
 assert.equal(unchanged?.status, "processing")

 // The panel marks the order refunded through the same two calls.
 await applyStatusEffects(started.orderId, effects)
 await db
 .update(orders)
 .set({ status: "refunded", paymentStatus: "refunded", metadata: effects.metadata })
 .where(eq(orders.id, started.orderId))
 assert.equal(await variantStock(), before)
 const [spent] = await db.select({ usageCount: campaigns.usageCount }).from(campaigns).where(eq(campaigns.id, campaignId))
 // Capturing spent one redemption and the refund gave it back.
 assert.equal(spent?.usageCount, 0)

 // The redemption and the units are already back, so repeating it changes neither.
 const again = await planStatusEffects(started.orderId, "refunded", now, "test")
 assert.equal(again.restoresStock, false)
 assert.equal(again.returnsRedemption, false)
 await applyStatusEffects(started.orderId, again)
 assert.equal(await variantStock(), before)
 const [still] = await db.select({ usageCount: campaigns.usageCount }).from(campaigns).where(eq(campaigns.id, campaignId))
 assert.equal(still?.usageCount, 0)
 })
})
