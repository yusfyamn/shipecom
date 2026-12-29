/**
 * Payments behind one small interface. Stripe Checkout today; the core only
 * knows `paymentConfigured` and `createCheckoutSession`. Without
 * STRIPE_SECRET_KEY checkout refuses the order before anything is written,
 * because an order that can never be paid would hold its stock for nothing.
 */

export type CheckoutLine = { name: string; quantity: number; unitAmountMinor: number }

/** True when a provider key is present. Read per request, not at startup. */
export function paymentConfigured(): boolean {
 return Boolean(process.env.STRIPE_SECRET_KEY?.trim())
}

export async function createCheckoutSession(input: {
 orderId: string
 displayId: number
 email: string
 currency: string
 items: CheckoutLine[]
 /** Taken off the goods, so the provider collects what the order records. Shipping is not discounted. */
 discountMinor?: number
 /** Flat fee from store settings, already copied onto the order. 0 means free. */
 shippingMinor?: number
}): Promise<string | null> {
 const key = process.env.STRIPE_SECRET_KEY?.trim()
 if (!key) return null
 // Tests set this so an order can be placed without calling the provider.
 if (process.env.PAYMENT_SKIP_SESSION === "1") return "about:payment"
 const origin = process.env.STOREFRONT_URL?.trim().replace(/\/$/, "") || "http://127.0.0.1:4322"
 const body = new URLSearchParams()
 body.set("mode", "payment")
 body.set("payment_method_types[0]", "card")
 body.set("customer_email", input.email)
 body.set("client_reference_id", input.orderId)
 body.set("success_url", `${origin}/order/success?orderId=${input.orderId}&display_id=${input.displayId}`)
 body.set("cancel_url", `${origin}/checkout?orderId=${input.orderId}`)
 body.set("metadata[orderId]", input.orderId)
 input.items.forEach((item, index) => {
 body.set(`line_items[${index}][quantity]`, String(item.quantity))
 body.set(`line_items[${index}][price_data][currency]`, input.currency)
 body.set(`line_items[${index}][price_data][unit_amount]`, String(item.unitAmountMinor))
 body.set(`line_items[${index}][price_data][product_data][name]`, item.name)
 })
 // A line of its own, not part of the coupon. The coupon only covers the goods,
 // so a free-product code still collects the shipping fee.
 const shippingMinor = Math.max(0, Math.round(input.shippingMinor ?? 0))
 if (shippingMinor > 0) {
 const index = input.items.length
 body.set(`line_items[${index}][quantity]`, "1")
 body.set(`line_items[${index}][price_data][currency]`, input.currency)
 body.set(`line_items[${index}][price_data][unit_amount]`, String(shippingMinor))
 body.set(`line_items[${index}][price_data][product_data][name]`, "Shipping")
 }
 const discountMinor = Math.min(merchandiseOf(input.items), Math.max(0, Math.round(input.discountMinor ?? 0)))
 if (discountMinor > 0) {
 const coupon = await createCoupon(key, input.currency, discountMinor)
 if (!coupon) return null
 body.set("discounts[0][coupon]", coupon)
 }
 try {
 const res = await fetch("https://api.stripe.com/v1/checkout/sessions", {
 method: "POST",
 headers: { authorization: `Bearer ${key}`, "content-type": "application/x-www-form-urlencoded" },
 body,
 })
 if (!res.ok) return null
 const data = (await res.json()) as { url?: string }
 return data.url ?? null
 } catch {
 return null
 }
}

/** One-off coupon for exactly the discount the order recorded. Line prices stay
 * intact, and the charged total matches the order. */
async function createCoupon(key: string, currency: string, amountMinor: number): Promise<string | null> {
 const coupon = new URLSearchParams()
 coupon.set("amount_off", String(amountMinor))
 coupon.set("currency", currency)
 coupon.set("duration", "once")
 coupon.set("name", "Discount")
 coupon.set("max_redemptions", "1")
 try {
 const res = await fetch("https://api.stripe.com/v1/coupons", {
 method: "POST",
 headers: { authorization: `Bearer ${key}`, "content-type": "application/x-www-form-urlencoded" },
 body: coupon,
 })
 if (!res.ok) return null
 const data = (await res.json()) as { id?: string }
 return data.id ?? null
 } catch {
 return null
 }
}

function merchandiseOf(items: CheckoutLine[]): number {
 return items.reduce((sum, item) => sum + Math.max(0, item.unitAmountMinor) * Math.max(0, item.quantity), 0)
}
