import { NextResponse, type NextRequest } from "next/server"
import { ADMIN_SESSION_COOKIE } from "@/server/auth/session-cookie"

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl
  if (
    process.env.MARKETING_EMBED === "true" &&
    (pathname === "/embed/dashboard" || pathname.startsWith("/embed/dashboard/"))
  ) {
    return NextResponse.next()
  }

  const hasSession = Boolean(request.cookies.get(ADMIN_SESSION_COOKIE)?.value)
  if (hasSession) return NextResponse.next()
 // The storefront reads the catalog without an admin session.
 if (pathname.startsWith("/api/store/")) return NextResponse.next()
 if (pathname.startsWith("/api/")) {
    return NextResponse.json({ error: "unauthenticated" }, { status: 401 })
  }

  const login = new URL("/login", request.url)
  login.searchParams.set("next", pathname)
  return NextResponse.redirect(login)
}

export const config = {
  matcher: ["/((?!login|_next|favicon.ico|.*\\..*).*)"],
}
