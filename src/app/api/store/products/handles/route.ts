import { listStoreProductHandles } from "@/server/db/storefront/storefront-catalog"

export async function GET() {
 return Response.json({ handles: await listStoreProductHandles() })
}
