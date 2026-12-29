import type { AdminFilterChip } from "@/components/admin/shared/admin-active-filter-chips"
import {
  adminOrdersScopeLabel,
  orderStatusFilterValues,
  toggleOrderStatusFilter,
  type AdminOrdersFilters,
} from "@/features/orders/filters"
import { orderStatusLabel } from "@/features/orders/status"
import { formatAdminDate } from "@/lib/admin/format/locale"
import {
  DEFAULT_ORDERS_SORT,
  isDefaultOrdersSort,
  ordersSortChipLabel,
} from "@/features/orders/sort"

export function buildOrderFilterChips(filters: AdminOrdersFilters): AdminFilterChip[] {
  const chips: AdminFilterChip[] = []
  if (filters.scope === "archived" || filters.scope === "all") {
    chips.push({ key: "scope", label: adminOrdersScopeLabel(filters.scope) })
  }
  if (!isDefaultOrdersSort(filters.sortBy, filters.sortDir)) {
    chips.push({ key: "sort", label: ordersSortChipLabel(filters.sortBy, filters.sortDir) })
  }
  for (const value of orderStatusFilterValues(filters.status)) {
    chips.push({ key: `status:${value}`, label: `Status: ${orderStatusLabel(value)}` })
  }
  if (filters.dateFrom) {
    chips.push({
      key: "dateFrom",
      label: `From: ${formatAdminDate(filters.dateFrom)}`,
    })
  }
  if (filters.dateTo) {
    chips.push({
      key: "dateTo",
      label: `To: ${formatAdminDate(filters.dateTo)}`,
    })
  }
  if (filters.amountMin || filters.amountMax) {
    chips.push({
      key: "amount",
      label: `Amount: ${filters.amountMin || "0"}–${filters.amountMax || "…"}`,
    })
  }
  if (filters.customerType !== "all") {
    chips.push({
      key: "customerType",
      label: filters.customerType === "corporate" ? "Business" : "Individual",
    })
  }
  return chips
}

const CHIP_PATCH: Record<
  string,
  (filters: AdminOrdersFilters) => Partial<AdminOrdersFilters> | "sort-reset"
> = {
  sort: () => "sort-reset",
  scope: () => ({ scope: "active" }),
  dateFrom: () => ({ dateFrom: "" }),
  dateTo: () => ({ dateTo: "" }),
  amount: () => ({ amountMin: "", amountMax: "" }),
  customerType: () => ({ customerType: "all" }),
}

export function applyFilterChipRemove(
  filters: AdminOrdersFilters,
  key: string,
): AdminOrdersFilters | "sort-reset" {
  if (key.startsWith("status:")) {
    return {
      ...filters,
      page: 1,
      status: toggleOrderStatusFilter(filters.status, key.slice("status:".length)),
    }
  }
  const patch = CHIP_PATCH[key]?.(filters)
  if (patch === "sort-reset") return "sort-reset"
  if (patch) return { ...filters, page: 1, ...patch }
  return { ...filters, page: 1 }
}

export function emptyOrderFilters(): AdminOrdersFilters {
  return {
    q: "",
    status: "all",
    paymentStatus: "all",
    dateFrom: "",
    dateTo: "",
    amountMin: "",
    amountMax: "",
    customerType: "all",
    page: 1,
    scope: "active",
    ...DEFAULT_ORDERS_SORT,
  }
}
