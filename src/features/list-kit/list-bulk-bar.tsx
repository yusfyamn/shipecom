"use client"

import type { ReactNode } from "react"
import { Archive, Trash2, X } from "@/lib/admin/icons"
import { AdminIcon } from "@/components/admin/shared/admin-icon"
import { AdminSelectBox } from "@/components/admin/shared/admin-select-box"
import { Button } from "@/components/ui/button"
import { adminSurface } from "@/lib/admin/ui/surface-classes"

type Props = {
  selectedCount: number
  /** "orders selected", "customers selected" — the noun stays with the module. */
  countLabel: string
  /** Already formatted amount, or nothing when the list has no total. */
  totalLabel?: ReactNode
  allSelected: boolean
  someSelected: boolean
  bulkSaving: boolean
  onSelectAll: () => void
  onClearSelection: () => void
  onArchiveConfirm: () => void
  onDeleteConfirm: () => void
}

export function ListBulkBar({
  selectedCount,
  countLabel,
  totalLabel,
  allSelected,
  someSelected,
  bulkSaving,
  onSelectAll,
  onClearSelection,
  onArchiveConfirm,
  onDeleteConfirm,
}: Props) {
  return (
    <div className={adminSurface.listBulkBar}>
      <div className="flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={allSelected ? onClearSelection : onSelectAll}
          className="flex items-center gap-1.5 text-caption-1-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <AdminSelectBox checked={allSelected} />
          {allSelected ? "Deselect all" : "Select all"}
        </button>
        <span className="text-caption-1-regular text-muted-foreground">
          <span className="text-body-semibold text-foreground">{selectedCount}</span> {countLabel}
        </span>
        {totalLabel != null ? (
          <span className="text-caption-1-regular text-muted-foreground">{totalLabel}</span>
        ) : null}
      </div>
      <div className={adminSurface.listBulkActions}>
        <Button size="sm" variant="outline" disabled={bulkSaving || !someSelected} onClick={onArchiveConfirm}>
          <AdminIcon icon={Archive} size="sm" className="mr-0.5" />
          Archive
        </Button>
        <Button
          size="sm"
          variant="outline"
          className="admin-btn-outline--danger"
          disabled={bulkSaving || !someSelected}
          onClick={onDeleteConfirm}
        >
          <AdminIcon icon={Trash2} size="sm" className="mr-0.5" />
          Delete
        </Button>
        <button
          type="button"
          onClick={onClearSelection}
          className="text-muted-foreground transition-colors hover:text-foreground"
          aria-label="Clear selection"
        >
          <AdminIcon icon={X} size="sm" />
        </button>
      </div>
    </div>
  )
}
