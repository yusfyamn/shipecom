import { listStoreCategories } from "@/server/db/storefront/storefront-catalog"

export async function GET() {
 return Response.json({ categories: await listStoreCategories() })
}
