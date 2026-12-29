"use client"

import { adminSurface } from "@/lib/admin/ui/surface-classes"
import type { AdminOrdersFilters } from "@/features/orders/filters"
import type { AdminOrdersSortField } from "@/features/orders/sort"
import { TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ListSelectSlot } from "@/features/list-kit"
import { cn } from "@/lib/utils"
import { ORDER_TABLE_COL_CLASS, ORDER_TABLE_COL_WIDTHS } from "./constants"
import { OrdersSortButton } from "./orders-sort-button"
import { orderCopy as copy } from "@/features/orders/copy"

type Props = {
  filters: AdminOrdersFilters
  selectMode: boolean
  onSort: (field: AdminOrdersSortField) => void
}

export function OrdersTableHeader({ filters, selectMode, onSort }: Props) {
  return (
    <>
      <colgroup>
        {ORDER_TABLE_COL_WIDTHS.map((width, index) => (
          <col key={index} className={ORDER_TABLE_COL_CLASS[index]} style={{ width }} />
        ))}
      </colgroup>
      <TableHeader>
        <TableRow className="bg-(--table-header-bg) hover:bg-(--table-header-bg)">
          <TableHead className={cn(adminSurface.tableHeadList, "whitespace-nowrap")}>
            <div className="flex min-w-0 items-center">
              <ListSelectSlot active={selectMode} />
              <OrdersSortButton
                label={copy.columns.orderNo}
                field="displayId"
                sortBy={filters.sortBy}
                sortDir={filters.sortDir}
                onSort={onSort}
                className="min-w-0"
              />
            </div>
          </TableHead>
          <TableHead className={cn(adminSurface.tableHeadList, adminSurface.tableColHideLg)}>
            <OrdersSortButton label={copy.columns.date} field="createdAt" sortBy={filters.sortBy} sortDir={filters.sortDir} onSort={onSort} />
          </TableHead>
          <TableHead className={cn(adminSurface.tableHeadList, "admin-orders-list-col-customer")}>
            <OrdersSortButton label={copy.columns.customer} field="customer" sortBy={filters.sortBy} sortDir={filters.sortDir} onSort={onSort} />
          </TableHead>
          <TableHead className={cn(adminSurface.tableHeadList, adminSurface.tableColHideMd)}>
            <OrdersSortButton label={copy.columns.items} field="items" sortBy={filters.sortBy} sortDir={filters.sortDir} onSort={onSort} />
          </TableHead>
          <TableHead className={cn(adminSurface.tableHeadList, adminSurface.tableColHideMd)}>
            <OrdersSortButton label={copy.columns.shipping} field="status" sortBy={filters.sortBy} sortDir={filters.sortDir} onSort={onSort} />
          </TableHead>
          <TableHead className={cn(adminSurface.tableHeadList, "whitespace-nowrap text-right")}>
            <OrdersSortButton label={copy.columns.amount} field="total" sortBy={filters.sortBy} sortDir={filters.sortDir} onSort={onSort} />
          </TableHead>
          <TableHead className={cn(adminSurface.tableHeadList, adminSurface.tableColActions)}>
            <span className="sr-only">{copy.columns.actions}</span>
          </TableHead>
        </TableRow>
      </TableHeader>
    </>
  )
}
