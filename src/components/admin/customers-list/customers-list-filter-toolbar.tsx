"use client"

import type { AdminCustomersListScope, AdminCustomersSegment } from "@/features/customers/filters"
import { ListToolbarDateRange } from "@/features/list-kit/list-toolbar"
import { CustomersFilterMenu } from "./customers-filter-menu"
import { customerCopy as copy } from "@/features/customers/copy"

type Props = {
 scope: AdminCustomersListScope
 segment: AdminCustomersSegment
 dateFrom: string
 dateTo: string
 minOrders: string
 disabled?: boolean
 onNavigate: (next: {
 scope: AdminCustomersListScope
 segment: AdminCustomersSegment
 dateFrom: string
 dateTo: string
 minOrders: string
 }) => void
}

export function CustomersListFilterToolbar({
 scope,
 segment,
 dateFrom,
 dateTo,
 minOrders,
 disabled,
 onNavigate,
}: Props) {
 return (
 <div className="inline-flex shrink-0 items-center gap-2">
 <CustomersFilterMenu
 scope={scope}
 segment={segment}
 minOrders={minOrders}
 disabled={disabled}
 onApply={(next) => onNavigate({ dateFrom, dateTo, ...next })}
 />
 <ListToolbarDateRange
 dateFrom={dateFrom}
 dateTo={dateTo}
 disabled={disabled}
 placeholder={copy.date}
 onRangeChange={({ from, to }) => onNavigate({ scope, segment, dateFrom: from, dateTo: to, minOrders })}
 />
 </div>
 )
}
