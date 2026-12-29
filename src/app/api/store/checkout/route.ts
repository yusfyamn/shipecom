import {
 rememberCart,
 startCheckout,
 type CheckoutAddress,
 type CheckoutItem,
} from "@/server/db/storefront/storefront-checkout"
import { rateLimit } from "@/server/http/rate-limit"
import { tokenFrom } from "../auth/session"

function itemsOf(value: unknown): CheckoutItem[] {
 if (!Array.isArray(value)) return []
 return value.flatMap((item) => {
 if (!item || typeof item !== "object") return []
 const row = item as Record<string, unknown>
 const quantity = Number(row.quantity)
 if (typeof row.variantId !== "string" || !Number.isFinite(quantity)) return []
 return [{ variantId: row.variantId, quantity }]
 })
}

/** Save the cart as soon as an email is known, before the order is placed. */
export async function PUT(request: Request) {
 const limited = rateLimit(request, "checkout")
 if (limited) return limited
 const body = (await request.json().catch(() => null)) as Record<string, unknown> | null
 const email = typeof body?.email === "string" ? body.email : ""
 await rememberCart({ email, items: itemsOf(body?.items) })
 return Response.json({ ok: true })
}

export async function POST(request: Request) {
 const limited = rateLimit(request, "checkout")
 if (limited) return limited
 const body = (await request.json().catch(() => null)) as Record<string, unknown> | null
 const result = await startCheckout({
 items: itemsOf(body?.items),
 address: (body?.shippingAddress ?? {}) as CheckoutAddress,
 promoCode: typeof body?.promoCode === "string" ? body.promoCode : null,
 sessionToken: await tokenFrom(request),
 })
 if (!result.ok) return Response.json({ error: result.error }, { status: 400 })
 return Response.json({
 orderId: result.orderId,
 displayId: result.displayId,
 totalAmount: result.totalAmount,
 url: result.url,
 reason: result.reason ?? null,
 })
}
