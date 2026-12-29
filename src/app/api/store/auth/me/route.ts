import { customerFromToken } from "@/server/db/storefront/storefront-account"
import { tokenFrom } from "../session"

export async function GET(request: Request) {
 const customer = await customerFromToken(await tokenFrom(request))
 return Response.json({ customer })
}
