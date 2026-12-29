import { quotePrices, quotePromotion, type PromoLine } from "@/server/db/storefront/storefront-pricing"

type RequestedLine = { variantId: string; quantity: number }

/** The browser names the variants and quantities. Prices come from the database,
 * so a preview cannot be talked into a discount the checkout would not give. */
function requestedOf(value: unknown): RequestedLine[] {
 if (!Array.isArray(value)) return []
 return value.flatMap((line) => {
 if (!line || typeof line !== "object") return []
 const row = line as Record<string, unknown>
 const quantity = Number(row.quantity)
 const variantId = typeof row.variantId === "string" ? row.variantId : ""
 if (!variantId || !Number.isFinite(quantity)) return []
 return [{ variantId, quantity }]
 })
}

export async function POST(request: Request) {
 const body = (await request.json().catch(() => null)) as Record<string, unknown> | null
 const requested = requestedOf(body?.lines)
 const prices = await quotePrices(requested.map((line) => line.variantId))
 const lines: PromoLine[] = requested.flatMap((line) => {
 const quote = prices[line.variantId]
 if (!quote) return []
 return [{ productId: quote.productId, variantId: line.variantId, quantity: line.quantity, unitPriceMinor: quote.priceAmount }]
 })
 const quote = await quotePromotion({
 code: typeof body?.code === "string" ? body.code : null,
 lines,
 })
 return Response.json(quote)
}
