"use client"

import { ListBulkBar } from "@/features/list-kit/list-bulk-bar"
import { formatPrice } from "@/lib/utils"
import { orderCopy as copy } from "@/features/orders/copy"
import type { OrderRow } from "@/features/orders/row"

type Props = {
  orders: OrderRow[]
  selectedIds: Set<string>
  allSelected: boolean
  someSelected: boolean
  bulkSaving: boolean
  onSelectAll: () => void
  onClearSelection: () => void
  onArchiveConfirm: () => void
  onDeleteConfirm: () => void
}

export function OrdersBulkBar({ orders, selectedIds, ...rest }: Props) {
 // A total only makes sense in one currency, so rows charged in another are left out.
 const currency = orders.find((o) => selectedIds.has(o.id))?.currencyCode
 const selectedTotal = orders
 .filter((o) => selectedIds.has(o.id) && o.currencyCode === currency)
 .reduce((sum, o) => sum + (o.totalAmount ?? 0), 0)

  return (
    <ListBulkBar
      {...rest}
      selectedCount={selectedIds.size}
      countLabel="orders selected"
      totalLabel={
        <>
          {copy.total} <span className="text-body-semibold tabular-nums text-foreground">{formatPrice(selectedTotal, currency)}</span>
        </>
      }
    />
  )
}
