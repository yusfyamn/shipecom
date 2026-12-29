import { NextResponse } from "next/server"
import { customerSessionCookie, readCustomerSessionToken } from "@/server/auth/customer-session"

const COOKIE = customerSessionCookie

export async function tokenFrom(request: Request): Promise<string | null> {
 return (await readCustomerSessionToken()) ?? cookieToken(request)
}

function cookieToken(request: Request): string | null {
 const header = request.headers.get("cookie")
 if (!header) return null
 for (const part of header.split(";")) {
 const [name, ...rest] = part.trim().split("=")
 if (name === COOKIE.name && rest.length > 0) return rest.join("=")
 }
 return null
}

export function withSession(body: unknown, token: string, status = 200): NextResponse {
 const response = NextResponse.json(body, { status })
 response.cookies.set(COOKIE.name, token, COOKIE.options)
 return response
}

export function withoutSession(body: unknown, status = 200): NextResponse {
 const response = NextResponse.json(body, { status })
 response.cookies.set(COOKIE.name, "", { ...COOKIE.options, maxAge: 0 })
 return response
}

export function jsonError(error: string, status: number): NextResponse {
 return NextResponse.json({ error }, { status })
}
