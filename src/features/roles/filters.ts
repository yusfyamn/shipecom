import { adminRoutes } from "@/config/admin-routes"

export const ROLES_PAGE_SIZE = 30

export type RolesFilters = { q: string; page: number }

export function parseRolesFilters(raw: Record<string, string | undefined>): RolesFilters {
 const page = parseInt(raw.page ?? "1", 10)
 return { q: raw.q ?? "", page: Number.isFinite(page) && page > 0 ? page : 1 }
}

export function rolesFiltersToHref(filters: RolesFilters): string {
 const params = new URLSearchParams()
 if (filters.q.trim()) params.set("q", filters.q.trim())
 if (filters.page > 1) params.set("page", String(filters.page))
 const qs = params.toString()
 return qs ? `${adminRoutes.roles}?${qs}` : adminRoutes.roles
}
