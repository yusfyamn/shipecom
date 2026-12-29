import { adminRoutes } from "@/config/admin-routes"
import { ORDER_STATUS_FILTER_OPTIONS } from "@/features/orders/status"
import {
 isDefaultOrdersSort,
 parseAdminOrdersSort,
 type AdminOrdersSortDir,
 type AdminOrdersSortField,
} from "@/features/orders/sort"

const ORDER_STATUS_FILTER_VALUES = ORDER_STATUS_FILTER_OPTIONS.map((option) => option.value)
const ORDER_STATUS_FILTER_SET = new Set<string>(ORDER_STATUS_FILTER_VALUES)

export type OrderStatusFilterValue = (typeof ORDER_STATUS_FILTER_VALUES)[number]

/** `all` or comma-separated statuses in canonical order (`pending,shipped`). */
export function parseOrderStatusFilter(raw: string | undefined): string {
 if (!raw || raw === "all") return "all"
 const picked = new Set(
 raw
 .split(",")
 .map((part) => part.trim())
 .filter((part) => ORDER_STATUS_FILTER_SET.has(part))
 )
 const ordered = ORDER_STATUS_FILTER_VALUES.filter((value) => picked.has(value))
 return ordered.length > 0 ? ordered.join(",") : "all"
}

function isOrderStatusFilterValue(value: string): value is OrderStatusFilterValue {
 return ORDER_STATUS_FILTER_SET.has(value)
}

export function orderStatusFilterValues(status: string): OrderStatusFilterValue[] {
 if (!status || status === "all") return []
 return status.split(",").filter(isOrderStatusFilterValue)
}

export function toggleOrderStatusFilter(current: string, value: string): string {
 if (!isOrderStatusFilterValue(value)) return current || "all"
 const picked = new Set(orderStatusFilterValues(current))
 if (picked.has(value)) picked.delete(value)
 else picked.add(value)
 const ordered = ORDER_STATUS_FILTER_VALUES.filter((option) => picked.has(option))
 return ordered.length > 0 ? ordered.join(",") : "all"
}

export const ADMIN_ORDERS_PAGE_SIZE = 30

export type AdminOrdersListScope = "active" | "archived" | "all"

export type AdminOrdersFilters = {
  q: string
  status: string
  paymentStatus: string
 dateFrom: string
 dateTo: string
 amountMin: string
 amountMax: string
 customerType: "all" | "individual" | "corporate"
 page: number
  sortBy: AdminOrdersSortField
  sortDir: AdminOrdersSortDir
  scope: AdminOrdersListScope
}

export function parseAdminOrdersSearchParams(
  sp: {
    q?: string
    status?: string
    paymentStatus?: string
 dateFrom?: string
 dateTo?: string
 amountMin?: string
 amountMax?: string
 customerType?: string
 page?: string
    sortBy?: string
    sortDir?: string
    scope?: string
  },
  defaults?: { scope?: AdminOrdersListScope }
): AdminOrdersFilters {
  const pageNum = parseInt(sp.page ?? "1", 10)
  const { sortBy, sortDir } = parseAdminOrdersSort(sp.sortBy, sp.sortDir)
  return {
    q: sp.q ?? "",
    status: parseOrderStatusFilter(sp.status),
    paymentStatus: sp.paymentStatus ?? "all",
 dateFrom: sp.dateFrom ?? "",
 dateTo: sp.dateTo ?? "",
 amountMin: /^\d+$/.test(sp.amountMin ?? "") ? sp.amountMin! : "",
 amountMax: /^\d+$/.test(sp.amountMax ?? "") ? sp.amountMax! : "",
 customerType:
 sp.customerType === "individual" || sp.customerType === "corporate" ? sp.customerType : "all",
    page: Number.isFinite(pageNum) && pageNum > 0 ? pageNum : 1,
    sortBy,
    sortDir,
 scope:
 sp.scope === "archived" || sp.scope === "all" || sp.scope === "active"
 ? sp.scope
 : defaults?.scope ?? "active",
  }
}

export function adminOrdersListBasePath(): string {
  return adminRoutes.orders
}

export function adminOrdersFiltersToHref(filters: AdminOrdersFilters): string {
  const p = new URLSearchParams()
  if (filters.scope !== "active") p.set("scope", filters.scope)
  if (filters.q.trim()) p.set("q", filters.q.trim())
  if (filters.status !== "all") p.set("status", filters.status)
  if (filters.dateFrom) p.set("dateFrom", filters.dateFrom)
  if (filters.dateTo) p.set("dateTo", filters.dateTo)
 if (filters.amountMin) p.set("amountMin", filters.amountMin)
 if (filters.amountMax) p.set("amountMax", filters.amountMax)
 if (filters.customerType !== "all") p.set("customerType", filters.customerType)
  if (filters.page > 1) p.set("page", String(filters.page))
  if (!isDefaultOrdersSort(filters.sortBy, filters.sortDir)) {
    p.set("sortBy", filters.sortBy)
    p.set("sortDir", filters.sortDir)
  }
  const qs = p.toString()
  const base = adminOrdersListBasePath()
  return qs ? `${base}?${qs}` : base
}

export function adminOrdersScopeLabel(scope: AdminOrdersListScope): string {
  if (scope === "archived") return "Archive"
 if (scope === "all") return "All"
 return "Active"
}

/** Default list scope `active` — only archive / all when selected filter counts. */
export function isOrdersScopeFilterActive(scope: AdminOrdersListScope): boolean {
  return scope !== "active"
}

export function hasActiveOrderFilters(f: AdminOrdersFilters): boolean {
  return (
    f.scope !== "active" ||
    f.status !== "all" ||
 f.dateFrom !== "" ||
 f.dateTo !== "" ||
 f.amountMin !== "" ||
 f.amountMax !== "" ||
 f.customerType !== "all"
  )
}
