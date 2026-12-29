import { getStoreCategory } from "@/server/db/storefront/storefront-catalog"

export async function GET(_request: Request, context: { params: Promise<{ handle: string }> }) {
 const { handle } = await context.params
 const category = await getStoreCategory(decodeURIComponent(handle))
 if (!category) return Response.json({ category: null }, { status: 404 })
 return Response.json({ category })
}
