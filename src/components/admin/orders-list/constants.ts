import { ADMIN_ORDERS_PAGE_SIZE } from "@/features/orders/filters"

export const ORDERS_PAGE_SIZE = ADMIN_ORDERS_PAGE_SIZE
export const ORDERS_TABLE_COL_SPAN = 7

export const ORDER_TABLE_COL_WIDTHS = [
  "6.75rem",
  "12.25rem",
  "13.5rem",
  "5.25rem",
  "8.75rem",
  "7rem",
  "2.75rem",
] as const

export const ORDER_TABLE_COL_CLASS: Record<number, string> = {
  1: "admin-orders-list-col-date",
  2: "admin-orders-list-col-customer",
  3: "admin-orders-list-col-tight",
  4: "admin-orders-list-col-tight",
  5: "admin-orders-list-col-tight",
  6: "admin-list-actions-col",
}
