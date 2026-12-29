"use client"

import type { OrderRow } from "@/features/orders/row"
import { ShoppingBag } from "@/lib/admin/icons"
import { ListTableBody } from "@/features/list-kit/list-table-body"
import { ORDERS_TABLE_COL_SPAN } from "./constants"
import { OrderTableRow } from "./order-table-row"

type Props = {
  orders: OrderRow[]
  loading: boolean
  isArchivedList: boolean
  hasActiveFilter: boolean
  selectMode: boolean
  selectedIds: Set<string>
  onToggleSelect: (id: string) => void
  onResetFilters: () => void
  onStatusChange: (id: string, status: string) => void
  onArchiveRow: (id: string) => void
  onDeleteRow: (id: string) => void
}

export function OrdersTableRows(props: Props) {
  const { orders, loading, isArchivedList, hasActiveFilter, selectMode, selectedIds, onResetFilters } = props

  return (
    <ListTableBody
      loading={loading}
      empty={orders.length === 0}
      colSpan={ORDERS_TABLE_COL_SPAN}
      emptyIcon={ShoppingBag}
      emptyTitle={isArchivedList ? "No archived orders" : "Order not found"}
      emptyDescription={
        hasActiveFilter
          ? "No orders match the active filters."
          : isArchivedList
            ? "Archived orders appear here."
            : "No orders yet."
      }
      onClearFilters={hasActiveFilter ? onResetFilters : undefined}
    >
      {orders.map((order) => (
        <OrderTableRow
          key={order.id}
          order={order}
          isArchivedList={isArchivedList}
          selectMode={selectMode}
          selected={selectedIds.has(order.id)}
          onToggleSelect={props.onToggleSelect}
          onStatusChange={props.onStatusChange}
          onArchiveRow={props.onArchiveRow}
          onDeleteRow={props.onDeleteRow}
        />
      ))}
    </ListTableBody>
  )
}
