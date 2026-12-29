"use client"

import { formatCurrency } from "@/components/admin/shared/order-list-helpers"
import { ListBulkBar } from "@/features/list-kit/list-bulk-bar"
import { customerCopy as copy } from "@/features/customers/copy"

type Props = {
 selectedCount: number
 selectedTotalSpent: number
 selectedCurrency?: string
  allSelected: boolean
  someSelected: boolean
  bulkSaving: boolean
  onSelectAll: () => void
  onClearSelection: () => void
  onArchiveConfirm: () => void
  onDeleteConfirm: () => void
}

export function CustomersBulkBar({ selectedCount, selectedTotalSpent, selectedCurrency, ...rest }: Props) {
  return (
    <ListBulkBar
      {...rest}
      selectedCount={selectedCount}
      countLabel="customers selected"
      totalLabel={
        <>
          {copy.spend}{" "}
          <span className="text-body-semibold tabular-nums text-foreground">{formatCurrency(selectedTotalSpent, selectedCurrency)}</span>
        </>
      }
    />
  )
}
