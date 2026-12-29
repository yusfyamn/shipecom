import { listOrders } from "@/server/db/storefront/storefront-account"
import { jsonError, tokenFrom } from "../auth/session"

export async function GET(request: Request) {
 const result = await listOrders(await tokenFrom(request))
 if (!result.ok) return jsonError(result.error, result.status)
 return Response.json({ orders: result.value })
}
