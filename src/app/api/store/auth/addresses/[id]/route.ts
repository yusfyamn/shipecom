import { deleteAddress, updateAddress } from "@/server/db/storefront/storefront-account"
import { jsonError, tokenFrom } from "../../session"

type Context = { params: Promise<{ id: string }> }

export async function PATCH(request: Request, context: Context) {
 const { id } = await context.params
 const body = (await request.json().catch(() => null)) as Record<string, unknown> | null
 const result = await updateAddress(await tokenFrom(request), id, body ?? {})
 if (!result.ok) return jsonError(result.error, result.status)
 return Response.json({ address: result.value })
}

export async function DELETE(request: Request, context: Context) {
 const { id } = await context.params
 const result = await deleteAddress(await tokenFrom(request), id)
 if (!result.ok) return jsonError(result.error, result.status)
 return Response.json({ ok: true })
}
