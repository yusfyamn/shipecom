import { getStoreProduct } from "@/server/db/storefront/storefront-catalog"

export async function GET(_request: Request, context: { params: Promise<{ handle: string }> }) {
 const { handle } = await context.params
 const product = await getStoreProduct(decodeURIComponent(handle))
 if (!product) return Response.json({ product: null }, { status: 404 })
 return Response.json({ product })
}
