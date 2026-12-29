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
import {
  hasActiveCategoryFilters,
  type CategoryFilters,
} from "@/features/catalog/categories/category-tree"

const copy = catalogCopy.categories

type Draft = Pick<CategoryFilters, "status" | "products" | "level">

const statusOptions = [
  { value: "all", label: copy.statusAll },
  { value: "active", label: copy.statusActive },
  { value: "passive", label: copy.statusPassive },
]
const productOptions = [
  { value: "all", label: copy.productsAll },
  { value: "with", label: copy.productsWith },
  { value: "without", label: copy.productsWithout },
]
const levelOptions = [
  { value: "all", label: copy.levelAll },
  { value: "roots", label: copy.levelRoots },
  { value: "children", label: copy.levelChildren },
]

function Section({
  label,
  value,
  options,
  onChange,
}: {
  label: string
  value: string
  options: { value: string; label: string }[]
  onChange: (value: string) => void
}) {
  return (
    <div className="px-1 py-2" onKeyDown={(event) => event.stopPropagation()}>
      <p className="mb-1.5 px-0.5 text-[12px] text-muted-foreground">{label}</p>
      <AdminSegmentedControl
        fullWidth
        size="sm"
       
        aria-label={label}
        value={value}
        onChange={onChange}
        options={options}
      />
    </div>
  )
}

export function CategoryFilterMenu({
  filters,
  disabled,
  onApply,
}: {
  filters: CategoryFilters
  disabled?: boolean
  onApply: (next: Draft) => void
}) {
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState<Draft>({ status: filters.status, products: filters.products, level: filters.level })

  function openMenu(next: boolean) {
    if (next) setDraft({ status: filters.status, products: filters.products, level: filters.level })
    setOpen(next)
  }

  const dirty = draft.status !== filters.status || draft.products !== filters.products || draft.level !== filters.level
  const active = hasActiveCategoryFilters(filters)

  return (
    <ListToolbarFilterDropdown
      open={open}
      onOpenChange={openMenu}
      active={active || open}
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
        <Section
          label={copy.filterStatus}
          value={draft.status}
          options={statusOptions}
          onChange={(status) => setDraft((current) => ({ ...current, status: status as Draft["status"] }))}
        />
        <Section
          label={copy.filterProducts}
          value={draft.products}
          options={productOptions}
          onChange={(products) => setDraft((current) => ({ ...current, products: products as Draft["products"] }))}
        />
        <Section
          label={copy.filterLevel}
          value={draft.level}
          options={levelOptions}
          onChange={(level) => setDraft((current) => ({ ...current, level: level as Draft["level"] }))}
        />
      </ListToolbarFilterPanel>
    </ListToolbarFilterDropdown>
  )
}
