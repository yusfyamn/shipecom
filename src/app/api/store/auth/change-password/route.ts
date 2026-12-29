import { rateLimit } from "@/server/http/rate-limit"
import { changePassword } from "@/server/db/storefront/storefront-account"
import { jsonError, tokenFrom } from "../session"

export async function POST(request: Request) {
 const limited = rateLimit(request, "auth")
 if (limited) return limited
 const body = (await request.json().catch(() => null)) as Record<string, unknown> | null
 const result = await changePassword(await tokenFrom(request), {
 oldPassword: body?.old_password,
 newPassword: body?.new_password,
 })
 if (!result.ok) return jsonError(result.error, result.status)
 return Response.json({ ok: true })
}
