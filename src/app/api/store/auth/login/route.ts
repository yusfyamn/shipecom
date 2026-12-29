import { rateLimit } from "@/server/http/rate-limit"
import { loginCustomer } from "@/server/db/storefront/storefront-account"
import { jsonError, withSession } from "../session"

export async function POST(request: Request) {
 const limited = rateLimit(request, "auth")
 if (limited) return limited
 const body = (await request.json().catch(() => null)) as Record<string, unknown> | null
 const result = await loginCustomer({ email: body?.email, password: body?.password })
 if (!result.ok) return jsonError(result.error, result.status)
 return withSession({ customer: result.value.customer }, result.value.token)
}
