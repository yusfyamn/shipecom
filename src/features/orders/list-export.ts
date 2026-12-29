import { minorToMajor } from "@/config/currency"
import { orderStatusFilterValues } from "@/features/orders/filters"
import type { AdminOrderListItem } from "@/features/orders/types"
import { orderStatusLabel } from "@/features/orders/status"
import { ordersStore } from "@/server/db/orders-store"
import { orderRecordToListItem } from "./list-query"

export async function listOrdersForExport(options: {
  q?: string
  status?: string
  dateFrom?: string
  dateTo?: string
  ids?: string[]
}): Promise<AdminOrderListItem[]> {
  const rows = await ordersStore.queryAll({
    q: options.q ?? "",
    status: orderStatusFilterValues(options.status ?? "all"),
    scope: "all",
    customerType: "all",
    amountMinMinor: null,
    amountMaxMinor: null,
    dateFrom: options.dateFrom ?? "",
    dateTo: options.dateTo ?? "",
    sortBy: "createdAt",
    sortDir: "desc",
    ids: options.ids?.length ? options.ids : undefined,
  })
  return rows.map(orderRecordToListItem)
}

export function exportFieldValue(row: AdminOrderListItem, key: string): string {
  switch (key) {
    case "displayId":
      return row.displayId != null ? `#${row.displayId}` : ""
    case "id":
      return row.id
    case "status":
      return orderStatusLabel(row.status)
    case "paymentStatus":
      return row.paymentStatus
    case "customerName":
      return row.customerName ?? ""
    case "customerEmail":
      return row.customerEmail ?? ""
    case "customerType":
      return row.customerType ?? ""
 case "totalAmount":
 return minorToMajor(row.totalAmount, row.currencyCode)
    case "createdAt":
      return row.createdAt
    default:
      return ""
  }
}
