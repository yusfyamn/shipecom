/**
 * Permanent redirects (308) for deprecated `/admin/*` page URLs → same path without prefix.
 */
export const ADMIN_LEGACY_REDIRECTS: { source: string; destination: string }[] = [
  { source: "/admin", destination: "/orders" },
  { source: "/admin/:path*", destination: "/:path*" },
]
