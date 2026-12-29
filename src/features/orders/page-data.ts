import { majorToMinor } from "@/config/currency"
import { ADMIN_ORDERS_PAGE_SIZE, orderStatusFilterValues, type AdminOrdersFilters } from "@/features/orders/filters"
import { requirePermission } from "@/server/auth/permissions"
import { getStoreCurrencyCode } from "@/server/db/store-settings"
import type { AdminOrdersPageData } from "@/features/orders/types"
import { expirePendingOrders } from "@/server/db/order-status"
import { ordersStore, type OrdersPageQuery } from "@/server/db/orders-store"
import { orderRecordToListItem } from "./list-query"

function toQuery(filters: AdminOrdersFilters, pageSize: number, currency: string): OrdersPageQuery {
 const amountMin = Number(filters.amountMin)
 const amountMax = Number(filters.amountMax)
 const money = (value: number) => majorToMinor(String(value), currency)
 return {
    q: filters.q,
    status: orderStatusFilterValues(filters.status),
    scope: filters.scope,
    customerType: filters.customerType,
 amountMinMinor: filters.amountMin && Number.isFinite(amountMin) ? money(amountMin) : null,
 amountMaxMinor: filters.amountMax && Number.isFinite(amountMax) ? money(amountMax) : null,
    dateFrom: filters.dateFrom,
    dateTo: filters.dateTo,
    sortBy: filters.sortBy,
    sortDir: filters.sortDir,
    page: filters.page,
    pageSize,
  }
}

export async function loadAdminOrdersPageData(
  filters: AdminOrdersFilters,
): Promise<AdminOrdersPageData> {
 await requirePermission("orders")
 // The hourly sweep covers an unattended store; opening this list does it now.
 await expirePendingOrders()
 const query = toQuery(filters, ADMIN_ORDERS_PAGE_SIZE, await getStoreCurrencyCode())
  const [{ rows, total }, summary, archivedCount] = await Promise.all([
    ordersStore.queryPage(query),
    ordersStore.summarize(query),
    ordersStore.countArchived(),
  ])

  return {
    orders: rows.map(orderRecordToListItem),
    total,
    summary: {
      totalOrders: summary.total,
      revenueMinor: summary.revenueMinor,
      deliveredCount: summary.deliveredCount,
      failedPaymentCount: summary.failedPaymentCount,
      archivedCount,
    },
  }
}
