"use client"

import { ListTableSelectShell } from "@/features/list-kit"
import { Table } from "@/components/ui/table"
import type { OrderRow } from "@/features/orders/row"
import type { AdminOrdersFilters } from "@/features/orders/filters"
import type { AdminOrdersSortField } from "@/features/orders/sort"
import { OrdersTableHeader } from "./orders-table-header"
import { OrdersTableRows } from "./orders-table-rows"
import "./orders-table.css"

type Props = {
  orders: OrderRow[]
  filters: AdminOrdersFilters
  loading: boolean
  isArchivedList: boolean
  hasActiveFilter: boolean
  selectMode: boolean
  selectedIds: Set<string>
  onSort: (field: AdminOrdersSortField) => void
  onToggleSelect: (id: string) => void
  onResetFilters: () => void
  onStatusChange: (id: string, status: string) => void
  onArchiveRow: (id: string) => void
  onDeleteRow: (id: string) => void
}

export function OrdersDesktopTable(props: Props) {
  const { filters, selectMode, onSort, ...rowProps } = props

  return (
    <div className="hidden lg:block">
      <ListTableSelectShell active={selectMode}>
        <Table className="admin-orders-list-table">
          <OrdersTableHeader filters={filters} selectMode={selectMode} onSort={onSort} />
          <OrdersTableRows {...rowProps} selectMode={selectMode} />
        </Table>
      </ListTableSelectShell>
    </div>
  )
}
