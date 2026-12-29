export const ORDER_STATUS_OPTIONS = [
  { value: "pending", label: "Pending" },
  { value: "processing", label: "Processing" },
  { value: "shipped", label: "Shipped" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
] as const

/** List filter — refunded is filter-only (refund API restores stock). */
export const ORDER_STATUS_FILTER_OPTIONS = [
  ...ORDER_STATUS_OPTIONS,
  { value: "refunded", label: "Refunded" },
] as const

export type OrderStatusValue = (typeof ORDER_STATUS_OPTIONS)[number]["value"]

export const ORDER_STATUS_CHART_COLOR: Record<OrderStatusValue, string> = {
  pending: "var(--color-yellow-400)",
  processing: "var(--color-accent-400)",
  shipped: "var(--color-purple-400)",
  delivered: "var(--color-lime-400)",
  cancelled: "var(--color-rose-400)",
}

export const ORDER_STATUS_DOT_COLOR: Record<string, string> = {
  ...ORDER_STATUS_CHART_COLOR,
  completed: ORDER_STATUS_CHART_COLOR.delivered,
  refunded: "var(--color-orange-400)",
}

const LEGACY_ORDER_STATUS_LABELS: Record<string, string> = {
  completed: "Completed",
  refunded: "Refunded",
}

export function orderStatusLabel(status: string): string {
  return (
    ORDER_STATUS_OPTIONS.find((o) => o.value === status)?.label ??
    LEGACY_ORDER_STATUS_LABELS[status] ??
    status
  )
}
