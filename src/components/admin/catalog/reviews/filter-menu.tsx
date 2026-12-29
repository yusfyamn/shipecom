"use client"

import { useState } from "react"
import { ChevronDown, Filter } from "@/lib/admin/icons"
import { AdminIcon } from "@/components/admin/shared/admin-icon"
import { AdminSegmentedControl } from "@/components/admin/shared/admin-segmented-control"
import {
  ListToolbarFilterDropdown,
  ListToolbarFilterPanel,
  ListToolbarFilterPanelFooter,
} from "@/features/list-kit/list-toolbar"
import { catalogCopy } from "@/features/catalog/copy"
import type { CatalogFilters } from "@/features/catalog/filters"

const copy = catalogCopy.reviews

const statusOptions = [
  { value: "all", label: copy.statusAll },
  { value: "pending", label: copy.statusPending },
  { value: "approved", label: copy.statusApproved },
  { value: "rejected", label: copy.statusRejected },
]

export function ReviewFilterMenu({
  filters,
  disabled,
  onApply,
}: {
  filters: CatalogFilters
  disabled?: boolean
  onApply: (status: string) => void
}) {
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState(filters.status)

  function openMenu(next: boolean) {
    if (next) setDraft(filters.status)
    setOpen(next)
  }

  const dirty = draft !== filters.status

  return (
    <ListToolbarFilterDropdown
      open={open}
      onOpenChange={openMenu}
      active={open}
      disabled={disabled}
      ariaLabel={copy.filterLabel}
      trigger={
        <>
          <AdminIcon icon={Filter} size="sm" className="shrink-0" aria-hidden />
          <span>{copy.filter}</span>
          <AdminIcon icon={ChevronDown} size="xs" />
        </>
      }
    >
      <ListToolbarFilterPanel
        footer={
          <ListToolbarFilterPanelFooter
            applyDisabled={!dirty}
            cancelLabel={copy.cancel}
            applyLabel={copy.apply}
            onCancel={() => setOpen(false)}
            onApply={() => {
              setOpen(false)
              onApply(draft)
            }}
          />
        }
      >
        <div className="px-1 py-2" onKeyDown={(event) => event.stopPropagation()}>
          <p className="mb-1.5 px-0.5 text-[12px] text-muted-foreground">{copy.filterStatus}</p>
          <AdminSegmentedControl
            fullWidth
            size="sm"
            aria-label={copy.filterStatus}
            value={draft}
            onChange={setDraft}
            options={statusOptions}
          />
        </div>
      </ListToolbarFilterPanel>
    </ListToolbarFilterDropdown>
  )
}
