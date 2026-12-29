import { rateLimit } from "@/server/http/rate-limit"
import { registerCustomer } from "@/server/db/storefront/storefront-account"
import { jsonError, withSession } from "../session"

export async function POST(request: Request) {
 const limited = rateLimit(request, "auth")
 if (limited) return limited
 const body = (await request.json().catch(() => null)) as Record<string, unknown> | null
 const result = await registerCustomer({
 email: body?.email,
 password: body?.password,
 firstName: body?.first_name,
 lastName: body?.last_name,
 phone: body?.phone,
 })
 if (!result.ok) return jsonError(result.error, result.status)
 return withSession({ customer: result.value.customer }, result.value.token)
}
