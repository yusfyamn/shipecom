import { deliverCheckout } from "./stripe-event"
/**
 * The risky half of checkout, run against Postgres: order creation ignores the
 * prices a browser could send and reserves stock, a short order is refused and
 * rolled back, a captured payment does not move stock again, and a mismatched
 * charge leaves the order pending. A spent campaign leaving it pending, a product with no
 * variants, and a refund returning stock and its redemption once, are covered
 * in `stock.test.ts`; the hashed storefront session is in `sessions.test.ts`.
 *
 * Uses the disposable Postgres database provisioned by the test runner.
 * See CONTRIBUTING.md for TEST_DATABASE_URL.
 *
 * Run: npm run test
 */
import assert from "node:assert/strict"
import { after, before, describe, it } from "node:test"
import { eq, inArray, sql } from "drizzle-orm"
import { closeDb, getDb } from "./database"
import {
 abandonedCarts,
 campaigns,
 orderItems,
 orders,
 paymentAttempts,
 productVariants,
 products,
 reviews,
} from "@/server/db/schema"
import { planStatusEffects, applyStatusEffects, expirePendingOrders, PENDING_ORDER_TTL_MS } from "@/server/db/order-status"
import { captureCheckout, rememberCart, startCheckout } from "@/server/db/storefront/storefront-checkout"
import { submitStoreReview } from "@/server/db/storefront/storefront-reviews"
import { takeStock } from "@/server/db/storefront/storefront-stock"
import { getStoreCurrencyCode } from "@/server/db/store-settings"

const db = getDb()
const stamp = new Date().toISOString()
const tag = `t_${Date.now().toString(36)}`
const productId = `prod_${tag}`
const variantId = `var_${tag}`
const otherVariantId = `var_${tag}_b`
const campaignId = `cmp_${tag}`
const campaignCode = tag.toUpperCase()

const address = { firstName: "Test", lastName: "Buyer", email: `${tag}@example.com`, city: "Austin" }

async function stock(): Promise<{ product: number; variant: number }> {
 const [product] = await db
 .select({ stockQuantity: products.stockQuantity })
 .from(products)
 .where(eq(products.id, productId))
 const [variant] = await db
 .select({ stockQuantity: productVariants.stockQuantity })
 .from(productVariants)
 .where(eq(productVariants.id, variantId))
 return { product: product?.stockQuantity ?? -1, variant: variant?.stockQuantity ?? -1 }
}

async function paymentOf(orderId: string): Promise<string | null> {
 const [row] = await db
 .select({ paymentStatus: orders.paymentStatus })
 .from(orders)
 .where(eq(orders.id, orderId))
 return row?.paymentStatus ?? null
}

before(async () => {
 // These orders are placed to test stock and capture, not the payment gate.
 process.env.STRIPE_SECRET_KEY = "sk_test"
 process.env.PAYMENT_SKIP_SESSION = "1"
 await db.insert(products).values({
 id: productId,
 title: "Checkout test tee",
 handle: `checkout-test-${tag}`,
 status: "published",
 priceAmountMinor: 5_000,
 stockQuantity: 100,
 createdAt: stamp,
 updatedAt: stamp,
 })
 await db.insert(productVariants).values([
 {
 id: variantId,
 productId,
 title: "Black / M",
 priceAmountMinor: 4_200,
 stockQuantity: 100,
 createdAt: stamp,
 updatedAt: stamp,
 },
 {
 id: otherVariantId,
 productId,
 title: "Black / L",
 priceAmountMinor: 4_200,
 stockQuantity: 40,
 createdAt: stamp,
 updatedAt: stamp,
 },
 ])
 await db.insert(campaigns).values({
 id: campaignId,
 code: campaignCode,
 name: "Checkout test",
 status: "active",
 application: "code",
 method: "fixed",
 value: 500,
 usageCount: 0,
 usageLimit: 1,
 createdAt: stamp,
 })
})

after(async () => {
 const placed = await db
 .select({ id: orders.id })
 .from(orders)
 .where(sql`${orders.customerEmail} like ${`%${tag}%`}`)
 const ids = placed.map((row) => row.id)
 if (ids.length > 0) {
 await db.delete(orderItems).where(inArray(orderItems.orderId, ids))
 await db.delete(paymentAttempts).where(inArray(paymentAttempts.orderId, ids))
 await db.delete(orders).where(inArray(orders.id, ids))
 }
 await db.delete(abandonedCarts).where(eq(abandonedCarts.customerEmail, address.email))
 await db.delete(reviews).where(eq(reviews.productId, productId))
 await db.delete(campaigns).where(eq(campaigns.id, campaignId))
 await db.delete(productVariants).where(inArray(productVariants.id, [variantId, otherVariantId]))
 await db.delete(products).where(eq(products.id, productId))
})
after(closeDb)

describe("rememberCart", () => {
 it("keeps one row per email, even when the two requests race", async () => {
 const items = [{ variantId, quantity: 1 }]
 const [first, second] = await Promise.all([
 rememberCart({ email: address.email, items }),
 rememberCart({ email: address.email.toUpperCase(), items }),
 ])
 assert.equal(first.ok && second.ok, true)
 const rows = await db
 .select({ id: abandonedCarts.id })
 .from(abandonedCarts)
 .where(sql`lower(${abandonedCarts.customerEmail}) = ${address.email}`)
 assert.equal(rows.length, 1)
 })
})

describe("submitStoreReview", () => {
 it("gives two reviews posted together different ids", async () => {
 const review = { productId, name: "Buyer", email: address.email, rating: 5, content: "Holds up." }
 const [first, second] = await Promise.all([submitStoreReview(review), submitStoreReview(review)])
 assert.equal(first.ok && second.ok, true)
 const rows = await db.select({ id: reviews.id }).from(reviews).where(eq(reviews.productId, productId))
 assert.equal(new Set(rows.map((row) => row.id)).size, rows.length)
 assert.equal(rows.length, 2)
 })
})

describe("startCheckout", () => {
 it("prices the order from the database and records the campaign", async () => {
 const result = await startCheckout({
 items: [{ variantId, quantity: 2 }],
 address,
 promoCode: campaignCode,
 })
 assert.equal(result.ok, true)
 if (!result.ok) return
 // 2 × 4200 from the variant row, minus the 500 campaign. The browser sent no price.
 assert.equal(result.totalAmount, 7_900)

 const [order] = await db.select().from(orders).where(eq(orders.id, result.orderId))
 // The order is charged in whatever currency the store is set to, not a hardcoded one.
 assert.equal(order?.currencyCode, await getStoreCurrencyCode())
 assert.equal(order?.paymentStatus, "pending")
 assert.equal(order?.metadata?.campaignId, campaignId)
 assert.equal(order?.metadata?.discountMinor, 500)
 })

 it("reserves stock when the order is placed, and refuses when there is not enough", async () => {
 const before = await stock()
 const placed = await startCheckout({ items: [{ variantId, quantity: 2 }], address })
 assert.equal(placed.ok, true)
 const held = await stock()
 assert.equal(held.variant, before.variant - 2)
 // The product total is the sum of its variants, so it drops by the same 2.
 assert.equal(held.product, before.product - 2)

 await db.update(productVariants).set({ stockQuantity: 1 }).where(eq(productVariants.id, variantId))
 const beforeShort = await db
 .select({ id: orders.id })
 .from(orders)
 .where(eq(orders.customerEmail, address.email))
 const short = await startCheckout({ items: [{ variantId, quantity: 4 }], address })
 assert.deepEqual(short, { ok: false, error: "Not enough stock for this order." })
 // The refusal rolls the transaction back: the one unit is still there and no order was added.
 assert.equal((await stock()).variant, 1)
 const afterShort = await db
 .select({ id: orders.id })
 .from(orders)
 .where(eq(orders.customerEmail, address.email))
 assert.equal(afterShort.length, beforeShort.length)
 await db.update(productVariants).set({ stockQuantity: 100 }).where(eq(productVariants.id, variantId))
 })

 it("refuses a variant that does not exist", async () => {
 const result = await startCheckout({
 items: [{ variantId: `missing_${tag}`, quantity: 1 }],
 address,
 })
 assert.deepEqual(result, { ok: false, error: "A product in the cart is no longer available." })
 })
})

describe("captureCheckout", () => {
 it("waits for a paid Stripe session before capture", async () => {
 const started = await startCheckout({ items: [{ variantId, quantity: 1 }], address })
 assert.equal(started.ok, true)
 if (!started.ok) return
 const reserved = await stock()
 const initial = await paymentOf(started.orderId)
 const currency = await getStoreCurrencyCode()
 for (const status of [undefined, "unpaid", "paid", "paid"]) {
 const response = await deliverCheckout(started.orderId, started.totalAmount, currency, status)
 assert.equal(response.status, 200)
 assert.equal(await paymentOf(started.orderId), status === "paid" ? "captured" : initial)
 assert.deepEqual(await stock(), reserved)
 }
 })

 it("captures a matching charge without moving stock a second time", async () => {
 const before = await stock()
 const started = await startCheckout({ items: [{ variantId, quantity: 3 }], address })
 assert.equal(started.ok, true)
 if (!started.ok) return
 // The reservation happened at checkout, so capture must not take it again.
 const reserved = await stock()
 assert.equal(reserved.variant, before.variant - 3)

 const storeCurrency = await getStoreCurrencyCode()
 const captured = await captureCheckout(started.orderId, `cs_${tag}`, {
 amountMinor: started.totalAmount,
 currency: storeCurrency,
 })
 assert.equal(captured, true)
 assert.equal(await paymentOf(started.orderId), "captured")
 assert.deepEqual(await stock(), reserved)

 // A second report for the same order changes nothing.
 assert.equal(await captureCheckout(started.orderId, `cs_${tag}_again`), false)
 assert.deepEqual(await stock(), reserved)
 })

 it("leaves the order pending when the charged amount or currency differs", async () => {
 const started = await startCheckout({ items: [{ variantId, quantity: 1 }], address })
 assert.equal(started.ok, true)
 if (!started.ok) return
 const before = await stock()

 const storeCurrency = await getStoreCurrencyCode()
 const otherCurrency = storeCurrency === "eur" ? "usd" : "eur"
 assert.equal(
 await captureCheckout(started.orderId, `cs_${tag}_low`, { amountMinor: started.totalAmount - 1, currency: storeCurrency }),
 false,
 )
 assert.equal(
 await captureCheckout(started.orderId, `cs_${tag}_other`, { amountMinor: started.totalAmount, currency: otherCurrency }),
 false,
 )
 assert.equal(await paymentOf(started.orderId), "pending")
 assert.deepEqual(await stock(), before)
 })

})

describe("product stock follows its variants", () => {
 it("sells one variant and keeps the product total equal to the sum", async () => {
 const before = await stock()
 const started = await startCheckout({ items: [{ variantId, quantity: 5 }], address })
 assert.equal(started.ok, true)
 const after = await stock()
 assert.equal(after.variant, before.variant - 5)
 const [other] = await db
 .select({ stockQuantity: productVariants.stockQuantity })
 .from(productVariants)
 .where(eq(productVariants.id, otherVariantId))
 // The size that was not bought is untouched, and the product shows both.
 assert.equal(other?.stockQuantity, 40)
 assert.equal(after.product, after.variant + (other?.stockQuantity ?? 0))
 })
})

describe("cancelling an unpaid order", () => {
 it("returns the stock reserved at checkout, and only once", async () => {
 const before = await stock()
 const started = await startCheckout({ items: [{ variantId, quantity: 2 }], address })
 assert.equal(started.ok, true)
 if (!started.ok) return
 assert.equal((await stock()).variant, before.variant - 2)

 const now = new Date().toISOString()
 const effects = await planStatusEffects(started.orderId, "cancelled", now, null)
 assert.equal(effects.restoresStock, true)
 await applyStatusEffects(started.orderId, effects)
 await db.update(orders).set({ status: "cancelled" }).where(eq(orders.id, started.orderId))
 assert.equal((await stock()).variant, before.variant)

 // Cancelling again must not add the units a second time.
 const again = await planStatusEffects(started.orderId, "cancelled", now, null)
 assert.equal(again.restoresStock, false)
 })
})

describe("expirePendingOrders", () => {
 it("cancels an abandoned checkout and returns its stock, leaving a fresh one", async () => {
 const before = await stock()
 const abandoned = await startCheckout({ items: [{ variantId, quantity: 2 }], address })
 const fresh = await startCheckout({ items: [{ variantId, quantity: 1 }], address })
 assert.equal(abandoned.ok && fresh.ok, true)
 if (!abandoned.ok || !fresh.ok) return
 // Age only the first order past the window.
 const old = new Date(Date.now() - PENDING_ORDER_TTL_MS - 60_000).toISOString()
 await db.update(orders).set({ createdAt: old }).where(eq(orders.id, abandoned.orderId))
 const expired = await expirePendingOrders()
 assert.ok(expired >= 1)
 assert.equal(await paymentOf(abandoned.orderId), "pending")
 const [row] = await db.select({ status: orders.status }).from(orders).where(eq(orders.id, abandoned.orderId))
 assert.equal(row?.status, "cancelled")
 // The abandoned two units came back; the fresh order still holds its one.
 assert.equal((await stock()).variant, before.variant - 1)
 assert.equal(await paymentOf(fresh.orderId), "pending")
 })
})

describe("takeStock", () => {
 it("refuses a sale it cannot fill and gives a refund back", async () => {
 const started = await startCheckout({ items: [{ variantId, quantity: 2 }], address })
 assert.equal(started.ok, true)
 if (!started.ok) return
 // Leave less on hand than the line asks for, so the sale has to refuse.
 await db.update(productVariants).set({ stockQuantity: 1 }).where(eq(productVariants.id, variantId))
 assert.equal(await takeStock(started.orderId, -1), false)
 assert.equal((await stock()).variant, 1)
 await takeStock(started.orderId, 1)
 assert.equal((await stock()).variant, 3)
 })
})
