import { rateLimit } from "@/server/http/rate-limit"
import { listStoreReviews, submitStoreReview } from "@/server/db/storefront/storefront-reviews"

export async function GET(request: Request) {
 const url = new URL(request.url)
 const product = url.searchParams.get("product")
 if (!product) return Response.json({ reviews: [], count: 0, avgRating: 0 })
 const number = (key: string) => {
 const raw = url.searchParams.get(key)
 return raw ? Number(raw) : undefined
 }
 const data = await listStoreReviews(product, { page: number("page"), limit: number("limit") })
 return Response.json(data)
}

export async function POST(request: Request) {
 const limited = rateLimit(request, "auth")
 if (limited) return limited
 const body = (await request.json().catch(() => null)) as Record<string, unknown> | null
 const result = await submitStoreReview({
 productId: typeof body?.productId === "string" ? body.productId : "",
 name: typeof body?.name === "string" ? body.name : "",
 email: typeof body?.email === "string" ? body.email : "",
 rating: Number(body?.rating),
 content: typeof body?.content === "string" ? body.content : "",
 })
 if (!result.ok) return Response.json({ error: result.error }, { status: 400 })
 return Response.json({ ok: true })
}
