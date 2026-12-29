import { adminRoutes } from "@/config/admin-routes"

export type CatalogFilters = {
 q: string
 status: string
 /** Products only. Other lists leave it on "active". */
 scope: string
 /** Products only. Other lists leave it empty. */
 categories: string[]
 page: number
}

type Raw = Record<string, string | undefined>

function pageOf(raw: string | undefined): number {
  const page = parseInt(raw ?? "1", 10)
  return Number.isFinite(page) && page > 0 ? page : 1
}

const scopes = ["active", "archived", "all"]

/** Keep only values the list actually filters on. Anything else becomes "all". */
export function parseCatalogFilters(raw: Raw, statuses: readonly string[]): CatalogFilters {
 return {
 q: raw.q ?? "",
 status: statuses.includes(raw.status ?? "") ? raw.status! : "all",
 scope: scopes.includes(raw.scope ?? "") ? raw.scope! : "active",
 categories: (raw.cats ?? "").split(",").map((id) => id.trim()).filter(Boolean),
 page: pageOf(raw.page),
 }
}

export function catalogFiltersToHref(base: string, filters: CatalogFilters): string {
 const params = new URLSearchParams()
 if (filters.q.trim()) params.set("q", filters.q.trim())
 if (filters.status !== "all") params.set("status", filters.status)
 if (filters.scope !== "active") params.set("scope", filters.scope)
 if (filters.categories.length > 0) params.set("cats", filters.categories.join(","))
 if (filters.page > 1) params.set("page", String(filters.page))
 const qs = params.toString()
 return qs ? `${base}?${qs}` : base
}

export const productStatuses = ["published", "draft", "archived"] as const
export const reviewStatuses = ["pending", "approved", "rejected"] as const
export const campaignStatuses = ["active", "scheduled", "expired", "disabled"] as const

export const catalogBases = {
 products: adminRoutes.products,
 collections: adminRoutes.collections,
  abandonedCarts: adminRoutes.abandonedCarts,
  reviews: adminRoutes.reviews,
 campaigns: adminRoutes.campaigns,
} as const
