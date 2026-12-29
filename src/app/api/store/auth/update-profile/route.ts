import { updateProfile } from "@/server/db/storefront/storefront-account"
import { jsonError, tokenFrom } from "../session"

export async function PATCH(request: Request) {
 const body = (await request.json().catch(() => null)) as Record<string, unknown> | null
 const result = await updateProfile(await tokenFrom(request), {
 firstName: body?.first_name,
 lastName: body?.last_name,
 phone: body?.phone,
 })
 if (!result.ok) return jsonError(result.error, result.status)
 return Response.json({ customer: result.value })
}
