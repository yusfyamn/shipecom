"use client"

import type { AdminOrdersFilters } from "@/features/orders/filters"
import { ListToolbarDateRange } from "@/features/list-kit/list-toolbar"
import { OrderStatusFilterMenu } from "./order-status-filter-menu"

export type OrderListFilterToolbarProps = {
  filters: AdminOrdersFilters
  disabled?: boolean
  onNavigate: (next: AdminOrdersFilters) => void
}

export function OrderListFilterToolbar({ filters, disabled, onNavigate }: OrderListFilterToolbarProps) {
  return (
    <div className="inline-flex shrink-0 items-center gap-2">
      <OrderStatusFilterMenu
        scope={filters.scope}
        status={filters.status}
        amountMin={filters.amountMin}
        amountMax={filters.amountMax}
        customerType={filters.customerType}
        disabled={disabled}
        onApply={(next) => onNavigate({ ...filters, ...next, page: 1 })}
      />
      <ListToolbarDateRange
        dateFrom={filters.dateFrom}
        dateTo={filters.dateTo}
        disabled={disabled}
        onRangeChange={({ from, to }) => onNavigate({ ...filters, dateFrom: from, dateTo: to, page: 1 })}
      />
    </div>
  )
}
