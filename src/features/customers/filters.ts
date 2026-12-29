import { adminRoutes } from "@/config/admin-routes"

export const ADMIN_CUSTOMERS_PAGE_SIZE = 20

export type AdminCustomersListScope = "active" | "archived"

export type AdminCustomersSegment = "all" | "registered" | "guest"

export type AdminCustomersFilters = {
  q: string
  scope: AdminCustomersListScope
  segment: AdminCustomersSegment
  dateFrom: string
  dateTo: string
  minOrders: string
  page: number
}

export function parseAdminCustomersSearchParams(sp: {
  q?: string
  scope?: string
  segment?: string
  dateFrom?: string
  dateTo?: string
  minOrders?: string
  page?: string
}): AdminCustomersFilters {
  const pageNum = parseInt(sp.page ?? "1", 10)
  const scope = sp.scope === "archived" ? "archived" : "active"
  const segmentRaw = sp.segment
 const segment: AdminCustomersSegment =
 segmentRaw === "registered" || segmentRaw === "guest" ? segmentRaw : "all"
  return {
    q: sp.q ?? "",
    scope,
    segment,
    dateFrom: sp.dateFrom ?? "",
    dateTo: sp.dateTo ?? "",
    minOrders: sp.minOrders ?? "",
    page: Number.isFinite(pageNum) && pageNum > 0 ? pageNum : 1,
  }
}

export function adminCustomersFiltersToHref(filters: AdminCustomersFilters): string {
  const p = new URLSearchParams()
  if (filters.q.trim()) p.set("q", filters.q.trim())
  if (filters.scope === "archived") p.set("scope", "archived")
  if (filters.segment !== "all") p.set("segment", filters.segment)
  if (filters.dateFrom) p.set("dateFrom", filters.dateFrom)
  if (filters.dateTo) p.set("dateTo", filters.dateTo)
  if (filters.minOrders.trim()) p.set("minOrders", filters.minOrders.trim())
  if (filters.page > 1) p.set("page", String(filters.page))
  const qs = p.toString()
  return qs ? `${adminRoutes.customers}?${qs}` : adminRoutes.customers
}

export function emptyCustomerFilters(): AdminCustomersFilters {
  return {
    q: "",
    scope: "active",
    segment: "all",
    dateFrom: "",
    dateTo: "",
    minOrders: "",
    page: 1,
  }
}

export function hasActiveCustomerFilters(f: AdminCustomersFilters): boolean {
  return (
    f.scope === "archived" ||
    f.segment !== "all" ||
    f.dateFrom !== "" ||
    f.dateTo !== "" ||
    f.minOrders !== ""
  )
}
