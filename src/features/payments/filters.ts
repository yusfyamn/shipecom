import { adminRoutes } from "@/config/admin-routes"

export const ADMIN_PAYMENTS_PAGE_SIZE = 30

export type AdminPaymentsFilters = {
  q: string
  page: number
}

export function parseAdminPaymentsSearchParams(sp: { q?: string; page?: string }): AdminPaymentsFilters {
  const pageNum = parseInt(sp.page ?? "1", 10)
  return {
    q: sp.q ?? "",
    page: Number.isFinite(pageNum) && pageNum > 0 ? pageNum : 1,
  }
}

export function adminPaymentsFiltersToHref(filters: AdminPaymentsFilters): string {
  const p = new URLSearchParams()
  if (filters.q.trim()) p.set("q", filters.q.trim())
  if (filters.page > 1) p.set("page", String(filters.page))
  const qs = p.toString()
  const base = adminRoutes.paymentLogs
  return qs ? `${base}?${qs}` : base
}

export function emptyPaymentFilters(): AdminPaymentsFilters {
  return { q: "", page: 1 }
}

export function hasActivePaymentFilters(f: AdminPaymentsFilters): boolean {
  return f.q.trim() !== ""
}
