"use client"

import { AdminSelectBox } from "@/components/admin/shared/admin-select-box"
import { OrderFulfillmentListLabel } from "@/components/admin/shared/admin-order-status-badge"
import { adminListRowHover, adminListRowPad, isInteractiveRowTarget } from "@/components/admin/shared/admin-list-utils"
import {
  customerTypeBadge,
  formatCurrency,
  formatOrderListDateTime,
  orderItemQuantityTotal,
  OrderItemCountBadge,
} from "@/components/admin/shared/order-list-helpers"
import type { ShippingAddress } from "@/components/admin/order-list/types"
import { adminRoutes } from "@/config/admin-routes"
import { useAdminRouter } from "@/lib/admin/use-admin-router"
import { adminSurface } from "@/lib/admin/ui/surface-classes"
import type { OrderRow } from "@/features/orders/row"
import { ListSelectSlot } from "@/features/list-kit"
import { cn } from "@/lib/utils"
import { OrderRowActionsMenu } from "./order-row-actions-menu"
import { orderCopy as copy } from "@/features/orders/copy"

type Props = {
  order: OrderRow
  isArchivedList: boolean
  selectMode: boolean
  selected: boolean
  onToggleSelect: (id: string) => void
  onStatusChange: (id: string, status: string) => void
  onArchiveRow: (id: string) => void
  onDeleteRow: (id: string) => void
}

export function OrderTableRow({
  order,
  isArchivedList,
  selectMode,
  selected,
  onToggleSelect,
  onStatusChange,
  onArchiveRow,
  onDeleteRow,
}: Props) {
  const router = useAdminRouter()
  const rowPad = adminListRowPad.collapsed
  const displayId = order.displayId ?? order.id.slice(0, 8)
  const itemCount = orderItemQuantityTotal(order.items)
  const customerType = (order.customerType ??
    (order.billingAddress ?? order.shippingAddress)?.customerType) as ShippingAddress["customerType"] | undefined

  return (
    <tr
      data-slot="table-row"
      data-order-row-id={order.id}
      onClick={(e) => {
        if (isInteractiveRowTarget(e.target)) return
        if (selectMode) {
          onToggleSelect(order.id)
          return
        }
        router.push(adminRoutes.orderDetail(order.id))
      }}
      className={cn("cursor-pointer border-b transition-colors", adminListRowHover)}
    >
      <td className={cn(rowPad, "whitespace-nowrap align-middle")}>
        <div className="flex min-w-0 items-center">
          <ListSelectSlot active={selectMode} ariaHidden={!selectMode}>
            <button
              type="button"
              data-skip-row-expand
              onClick={(e) => {
                e.stopPropagation()
                onToggleSelect(order.id)
              }}
              className="flex size-6 shrink-0 items-center justify-center"
              aria-label={selected ? "Remove from selection" : "Select"}
            >
              <AdminSelectBox checked={selected} />
            </button>
          </ListSelectSlot>
          {selectMode ? (
            <span className="admin-order-no tabular-nums">#{displayId}</span>
          ) : (
            <a
              href={adminRoutes.orderDetail(order.id)}
              data-skip-row-expand
              onClick={(e) => e.stopPropagation()}
              className="admin-order-no tabular-nums underline-offset-2 hover:underline"
            >
              #{displayId}
            </a>
          )}
        </div>
      </td>
      <td
        className={cn(rowPad, adminSurface.tableColHideLg, "admin-orders-list-col-date align-middle whitespace-nowrap text-caption-1-regular tabular-nums")}
        style={{ color: "var(--fg-subtle)" }}
      >
        {formatOrderListDateTime(order.createdAt)}
      </td>
      <td className={cn(rowPad, "admin-orders-list-col-customer min-w-0 align-middle")}>
        <div className="flex min-w-0 flex-nowrap items-center gap-1.5">
          <span className="min-w-0 truncate text-body-medium" style={{ color: "var(--fg-base)" }} title={order.customerName || undefined}>
            {order.customerName || "Guest customer"}
          </span>
          {customerType === "corporate" ? (
            <span className="shrink-0">{customerTypeBadge(customerType)}</span>
          ) : null}
        </div>
      </td>
      <td className={cn(rowPad, adminSurface.tableColHideMd, "admin-orders-list-col-tight align-middle")}>
        <OrderItemCountBadge count={itemCount} />
      </td>
      <td className={cn(rowPad, adminSurface.tableColHideMd, "admin-orders-list-col-tight align-middle")} data-skip-row-expand>
 <div className="flex min-w-0 items-center gap-1">
 <span className="relative inline-flex">
 <OrderFulfillmentListLabel status={order.status} />
 {order.hasPendingCancellationRequest ? (
 <span
 aria-label={copy.cancellationRequested}
 title={copy.cancellationRequested}
 className="absolute -top-0.5 -right-0.5 size-1.5 rounded-full bg-status-rose-text ring-2 ring-(--card-bg-inner)"
 />
 ) : null}
 </span>
 </div>
      </td>
      <td
        className={cn(rowPad, "admin-orders-list-col-tight text-right align-middle text-body-medium whitespace-nowrap tabular-nums")}
        style={{ color: "var(--fg-base)" }}
      >
        {formatCurrency(order.totalAmount, order.currencyCode)}
      </td>
      <td className={cn(rowPad, adminSurface.tableColActions, "align-middle")} data-skip-row-expand>
        <div className="flex items-center justify-end">
          <OrderRowActionsMenu
            order={order}
            selectMode={selectMode}
            archived={isArchivedList}
            onStatusChange={(val) => onStatusChange(order.id, val)}
            onArchive={() => onArchiveRow(order.id)}
            onDelete={() => onDeleteRow(order.id)}
          />
        </div>
      </td>
    </tr>
  )
}
