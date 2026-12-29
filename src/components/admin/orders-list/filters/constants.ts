import type { AdminOrdersListScope } from "@/features/orders/filters"

export const ORDER_SCOPE_OPTIONS: { value: AdminOrdersListScope; label: string }[] = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "archived", label: "Archive" },
]

export const ORDER_CUSTOMER_TYPE_OPTIONS = [
  { value: "all" as const, label: "All" },
  { value: "individual" as const, label: "Individual" },
  { value: "corporate" as const, label: "Business" },
]
