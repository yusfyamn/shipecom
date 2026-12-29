import { quotePrices } from "@/server/db/storefront/storefront-pricing"

export async function POST(request: Request) {
 const body = (await request.json().catch(() => null)) as { variantIds?: unknown } | null
 const ids = Array.isArray(body?.variantIds) ? body.variantIds.filter((id): id is string => typeof id === "string") : []
 return Response.json({ prices: await quotePrices(ids) })
}
