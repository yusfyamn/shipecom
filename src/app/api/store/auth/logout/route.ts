import { logoutCustomer } from "@/server/db/storefront/storefront-account"
import { tokenFrom, withoutSession } from "../session"

export async function POST(request: Request) {
 await logoutCustomer(await tokenFrom(request))
 return withoutSession({ ok: true })
}
