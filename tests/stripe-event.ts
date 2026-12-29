import { createHmac } from "node:crypto"
import { POST } from "@/app/api/store/stripe/webhook/route"

export async function deliverCheckout(orderId: string, amount: number, currency: string, status?: string) {
 const secret = "local-webhook-test"
 process.env.STRIPE_WEBHOOK_SECRET = secret
 const body = JSON.stringify({ type: "checkout.session.completed", data: { object: {
 id: "cs_" + orderId, client_reference_id: orderId,
 payment_status: status, currency, amount_total: amount,
 } } })
 const t = Math.floor(Date.now() / 1000)
 const v1 = createHmac("sha256", secret).update(t + "." + body).digest("hex")
 return POST(new Request("http://localhost/", {
 method: "POST", body, headers: { "stripe-signature": "t=" + t + ",v1=" + v1 },
 }))
}
