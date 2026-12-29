export const ADMIN_ORDERS_SORT_FIELDS = [
  "displayId",
  "createdAt",
  "customer",
  "items",
  "status",
  "total",
] as const

export type AdminOrdersSortField = (typeof ADMIN_ORDERS_SORT_FIELDS)[number]
export type AdminOrdersSortDir = "asc" | "desc"

export const DEFAULT_ORDERS_SORT: { sortBy: AdminOrdersSortField; sortDir: AdminOrdersSortDir } = {
  sortBy: "createdAt",
  sortDir: "desc",
}

/** Sensible sort direction on first click */
export const ORDERS_SORT_DEFAULT_DIR: Record<AdminOrdersSortField, AdminOrdersSortDir> = {
  displayId: "desc",
  createdAt: "desc",
  customer: "asc",
  items: "desc",
  status: "asc",
  total: "desc",
}

export function parseAdminOrdersSort(
  sortBy?: string,
  sortDir?: string
): { sortBy: AdminOrdersSortField; sortDir: AdminOrdersSortDir } {
  const by = ADMIN_ORDERS_SORT_FIELDS.includes(sortBy as AdminOrdersSortField)
    ? (sortBy as AdminOrdersSortField)
    : DEFAULT_ORDERS_SORT.sortBy
  const dir = sortDir === "asc" || sortDir === "desc" ? sortDir : DEFAULT_ORDERS_SORT.sortDir
  return { sortBy: by, sortDir: dir }
}

export function isDefaultOrdersSort(sortBy: AdminOrdersSortField, sortDir: AdminOrdersSortDir): boolean {
  return sortBy === DEFAULT_ORDERS_SORT.sortBy && sortDir === DEFAULT_ORDERS_SORT.sortDir
}

export const ORDERS_SORT_FIELD_LABELS: Record<AdminOrdersSortField, string> = {
  displayId: "Order no",
  createdAt: "Date",
  customer: "Customer",
  items: "Items",
  status: "Shipping / delivery",
  total: "Amount",
}

export function ordersSortChipLabel(sortBy: AdminOrdersSortField, sortDir: AdminOrdersSortDir): string {
  const field = ORDERS_SORT_FIELD_LABELS[sortBy]
  const dir =
    sortDir === "asc" ? "ascending" : "descending"
  return `Sort: ${field} (${dir})`
}
