import { listStoreProducts } from "@/server/db/storefront/storefront-catalog"

export async function GET(request: Request) {
 const url = new URL(request.url)
 const number = (key: string) => {
 const raw = url.searchParams.get(key)
 return raw ? Number(raw) : undefined
 }
 const data = await listStoreProducts({
 category: url.searchParams.get("category") ?? undefined,
 collection: url.searchParams.get("collection") ?? undefined,
 search: url.searchParams.get("search") ?? undefined,
 page: number("page"),
 limit: number("limit"),
 })
 return Response.json(data)
}
