import { getStoreCollection } from "@/server/db/storefront/storefront-catalog"

export async function GET(request: Request, context: { params: Promise<{ handle: string }> }) {
 const { handle } = await context.params
 const url = new URL(request.url)
 const number = (key: string) => {
 const raw = url.searchParams.get(key)
 return raw ? Number(raw) : undefined
 }
 const data = await getStoreCollection(decodeURIComponent(handle), {
 page: number("page"),
 limit: number("limit"),
 })
 return Response.json(data)
}
