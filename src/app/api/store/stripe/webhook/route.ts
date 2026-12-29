import { createHmac, timingSafeEqual } from "node:crypto"
import { captureCheckout } from "@/server/db/storefront/storefront-checkout"

/**
 * Stripe signs the raw body. We check that signature ourselves so the panel
 * does not take a Stripe SDK dependency for a single endpoint.
 */
function signedByStripe(payload: string, header: string | null, secret: string): boolean {
 if (!header) return false
 const parts = Object.fromEntries(header.split(",").map((part) => part.split("=", 2) as [string, string]))
 const timestamp = parts.t
 const signature = parts.v1
 if (!timestamp || !signature) return false
 // Stripe signs the moment it sends. Anything older has been replayed.
 const ageSeconds = Math.abs(Date.now() / 1000 - Number(timestamp))
 if (!Number.isFinite(ageSeconds) || ageSeconds > 300) return false
 const expected = createHmac("sha256", secret).update(`${timestamp}.${payload}`).digest("hex")
 const given = Buffer.from(signature)
 const computed = Buffer.from(expected)
 return given.length === computed.length && timingSafeEqual(given, computed)
}

export async function POST(request: Request) {
 const payload = await request.text()
 const secret = process.env.STRIPE_WEBHOOK_SECRET?.trim()
 // A missing secret must reject. Skipping the check would let anyone mark an order paid.
 if (!secret || !signedByStripe(payload, request.headers.get("stripe-signature"), secret)) {
 return Response.json({ error: "invalid signature" }, { status: 400 })
 }

 const event = JSON.parse(payload) as {
 type?: string
 data?: {
 object?: {
 id?: string
 payment_status?: string
 amount_total?: number
 currency?: string
 client_reference_id?: string
 metadata?: { orderId?: string }
 }
 }
 }
 if (event.type === "checkout.session.completed") {
 const session = event.data?.object
 const orderId = session?.metadata?.orderId || session?.client_reference_id
 const paidMinor = session?.amount_total
 // No amount means we cannot prove the charge matches the order.
 if (orderId && session?.id && session.payment_status === "paid" && session.currency && typeof paidMinor === "number") {
 await captureCheckout(orderId, session.id, { amountMinor: paidMinor, currency: session.currency })
 }
 }
 return Response.json({ received: true })
}
