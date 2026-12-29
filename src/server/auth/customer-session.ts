import { cookies } from "next/headers"

/** HttpOnly storefront session. Distinct from the admin cookie. */
export const CUSTOMER_SESSION_COOKIE = "shipecom_customer"

const SESSION_TTL_SECONDS = 60 * 60 * 24 * 30

export const customerSessionCookie = {
 name: CUSTOMER_SESSION_COOKIE,
 options: {
 httpOnly: true,
 sameSite: "lax" as const,
 secure: process.env.NODE_ENV === "production",
 path: "/",
 maxAge: SESSION_TTL_SECONDS,
 },
}

export async function readCustomerSessionToken(): Promise<string | null> {
 const jar = await cookies()
 return jar.get(CUSTOMER_SESSION_COOKIE)?.value ?? null
}
