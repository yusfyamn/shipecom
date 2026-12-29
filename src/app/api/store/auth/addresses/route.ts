import { createAddress, listAddresses } from "@/server/db/storefront/storefront-account"
import { jsonError, tokenFrom } from "../session"

export async function GET(request: Request) {
 const result = await listAddresses(await tokenFrom(request))
 if (!result.ok) return jsonError(result.error, result.status)
 return Response.json({ addresses: result.value })
}

export async function POST(request: Request) {
 const body = (await request.json().catch(() => null)) as Record<string, unknown> | null
 const result = await createAddress(await tokenFrom(request), body ?? {})
 if (!result.ok) return jsonError(result.error, result.status)
 return Response.json({ address: result.value }, { status: 201 })
}
