"use client"

import { ShoppingBag } from "@/lib/admin/icons"
import { AdminSelectBox } from "@/components/admin/shared/admin-select-box"
import { AdminEmptyState } from "@/components/admin/shared/admin-empty-state"
import {
  AdminMobileList,
  AdminMobileListRow,
  AdminMobileListSkeleton,
} from "@/components/admin/shared/admin-mobile-list"
import { OrderFulfillmentListLabel } from "@/components/admin/shared/admin-order-status-badge"
import {
  formatCurrency,
  formatOrderListDateTime,
  orderItemQuantityTotal,
} from "@/components/admin/shared/order-list-helpers"
import { adminRoutes } from "@/config/admin-routes"
import type { OrderRow } from "@/features/orders/row"

type Props = {
  orders: OrderRow[]
  loading: boolean
  isArchivedList: boolean
  hasActiveFilter: boolean
  selectMode: boolean
  selectedIds: Set<string>
  onToggleSelect: (id: string) => void
  onResetFilters: () => void
}

export function OrdersMobileSection({
  orders,
  loading,
  isArchivedList,
  hasActiveFilter,
  selectMode,
  selectedIds,
  onToggleSelect,
  onResetFilters,
}: Props) {
  return (
    <div className="lg:hidden">
      {loading ? (
        <AdminMobileListSkeleton rows={8} />
      ) : orders.length === 0 ? (
        <div className="px-4 py-10">
          <AdminEmptyState
            icon={ShoppingBag}
            title={isArchivedList ? "No archived orders" : "Order not found"}
            description={
              hasActiveFilter
                ? "No orders match the active filters."
                : isArchivedList
                  ? "Archived orders appear here."
                  : "No orders yet."
            }
            onClearFilters={hasActiveFilter ? onResetFilters : undefined}
          />
        </div>
      ) : (
        <AdminMobileList>
          {orders.map((order) => {
            const itemCount = orderItemQuantityTotal(order.items)
            const detailHref = adminRoutes.orderDetail(order.id)
            const orderNo = `#${order.displayId ?? order.id.slice(0, 8)}`
            const primary = (
              <>
                <span className="admin-order-no">{orderNo}</span>
                <span> · {order.customerName || "Guest"}</span>
              </>
            )
            const secondary = [formatOrderListDateTime(order.createdAt), itemCount > 0 ? `${itemCount} items` : null]
              .filter(Boolean)
              .join(" · ")

            if (selectMode) {
              return (
                <AdminMobileListRow
                  key={order.id}
                  showChevron={false}
                  selected={selectedIds.has(order.id)}
                  onClick={() => onToggleSelect(order.id)}
                  leading={
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center">
                      <AdminSelectBox checked={selectedIds.has(order.id)} />
                    </span>
                  }
                  primary={primary}
                  secondary={secondary || undefined}
                  trailing={<span className="text-body-medium tabular-nums">{formatCurrency(order.totalAmount, order.currencyCode)}</span>}
                />
              )
            }

            return (
              <AdminMobileListRow
                key={order.id}
                href={detailHref}
                primary={primary}
                secondary={secondary || undefined}
                trailing={
                  <div className="flex flex-col items-end gap-1">
                    <span className="text-body-medium tabular-nums">{formatCurrency(order.totalAmount, order.currencyCode)}</span>
                    <OrderFulfillmentListLabel status={order.status} />
                  </div>
                }
              />
            )
          })}
        </AdminMobileList>
      )}
    </div>
  )
}
