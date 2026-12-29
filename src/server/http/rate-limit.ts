import { NextResponse } from "next/server"

/**
 * A fixed window counted in this process. One store runs as one container, so
 * there is no second instance to share the count with and nothing to put in
 * front of the route. The map only keeps windows that have been seen, and a
 * window that has gone quiet is dropped the next time its key is asked.
 */
type Window = { count: number; resetAt: number }

const windows = new Map<string, Window>()

const MINUTE = 60_000

/** How many calls one address may make in a minute, per route group. */
const LIMITS = {
 /** Placing an order or saving a cart. Generous for a person, small for a script. */
 checkout: 30,
 /** Sign-in, registration, password changes, and reviews. Tight, because each guess is cheap and a review is public. */
 auth: 10,
} as const

export type RateGroup = keyof typeof LIMITS

/**
 * The address the request came from. Behind the storefront proxy this is the
 * last hop it appended; without one it is the socket address. A missing
 * address shares one bucket rather than skipping the limit.
 */
function clientAddress(request: Request): string {
 const forwarded = request.headers.get("x-forwarded-for")
 if (forwarded) {
 const hops = forwarded.split(",").map((hop) => hop.trim()).filter(Boolean)
 const last = hops[hops.length - 1]
 if (last) return last
 }
 return request.headers.get("x-real-ip")?.trim() || "unknown"
}

/**
 * Null when the call is allowed, or a 429 response when the address has used
 * its window. Counts the call either way, so a rejected one still costs.
 */
export function rateLimit(request: Request, group: RateGroup): NextResponse | null {
 const limit = LIMITS[group]
 const now = Date.now()
 const key = `${group}:${clientAddress(request)}`
 const window = windows.get(key)

 if (!window || window.resetAt <= now) {
 windows.set(key, { count: 1, resetAt: now + MINUTE })
 return null
 }

 window.count += 1
 if (window.count <= limit) return null

 const retryAfter = Math.max(1, Math.ceil((window.resetAt - now) / 1000))
 return NextResponse.json(
 { error: "Too many requests. Try again in a minute." },
 { status: 429, headers: { "retry-after": String(retryAfter) } },
 )
}
