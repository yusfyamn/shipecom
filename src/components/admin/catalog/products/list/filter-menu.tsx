"use client"

import { useState } from "react"
import { AdminCategoryPickerList } from "@/components/admin/shared/admin-category-picker-list"
import { AdminIcon } from "@/components/admin/shared/admin-icon"
import { AdminSegmentedControl } from "@/components/admin/shared/admin-segmented-control"
import {
 ListToolbarFilterDropdown,
 ListToolbarFilterPanel,
 ListToolbarFilterPanelFooter,
} from "@/features/list-kit/list-toolbar"
import { ChevronDown, Filter } from "@/lib/admin/icons"
import { catalogCopy } from "@/features/catalog/copy"
import type { CatalogFilters } from "@/features/catalog/filters"
import type { ProductCategoryOption } from "@/features/catalog/queries"

const copy = catalogCopy.products

const scopes = [
 { value: "all", label: copy.scopeAll },
 { value: "active", label: copy.scopeActive },
 { value: "archived", label: copy.scopeArchived },
]

const statuses = [
 { value: "all", label: copy.statusAll },
 { value: "published", label: copy.statusPublished },
 { value: "draft", label: copy.statusDraft },
]

/** Parents first, each child indented one level under its parent. */
function withDepth(options: ProductCategoryOption[]) {
 const byParent = new Map<string | null, ProductCategoryOption[]>()
 for (const option of options) {
 const list = byParent.get(option.parentId) ?? []
 list.push(option)
 byParent.set(option.parentId, list)
 }
 const flat: { id: string; label: string; depth: number }[] = []
 const walk = (parentId: string | null, depth: number) => {
 for (const option of byParent.get(parentId) ?? []) {
 flat.push({ id: option.id, label: option.name, depth })
 walk(option.id, depth + 1)
 }
 }
 walk(null, 0)
 return flat
}

function sameCategories(a: string[], b: string[]) {
 return a.length === b.length && a.every((id) => b.includes(id))
}

export function ProductFilterMenu({
 filters,
 categories,
 disabled,
 onApply,
}: {
 filters: CatalogFilters
 categories: ProductCategoryOption[]
 disabled?: boolean
 onApply: (next: Pick<CatalogFilters, "scope" | "status" | "categories">) => void
}) {
 const [open, setOpen] = useState(false)
 const [draft, setDraft] = useState({ scope: filters.scope, status: filters.status, categories: filters.categories })
 const options = withDepth(categories)

 function openMenu(next: boolean) {
 if (next) setDraft({ scope: filters.scope, status: filters.status, categories: [...filters.categories] })
 setOpen(next)
 }

 const dirty =
 draft.scope !== filters.scope ||
 draft.status !== filters.status ||
 !sameCategories(draft.categories, filters.categories)
 const active = filters.scope !== "active" || filters.status !== "all" || filters.categories.length > 0
 const triggerLabel =
 filters.scope !== "active"
 ? scopes.find((option) => option.value === filters.scope)?.label
 : filters.status !== "all"
 ? statuses.find((option) => option.value === filters.status)?.label
 : filters.categories.length === 1
 ? options.find((option) => option.id === filters.categories[0])?.label
 : filters.categories.length > 1
 ? copy.categoriesCount(filters.categories.length)
 : null

 return (
 <ListToolbarFilterDropdown
 open={open}
 onOpenChange={openMenu}
 active={active || open}
 disabled={disabled}
 ariaLabel={copy.filterLabel}
 trigger={
 triggerLabel ? (
 <>
 <span className="max-w-[9.5rem] truncate">{triggerLabel}</span>
 <AdminIcon icon={ChevronDown} size="xs" />
 </>
 ) : (
          <>
 <AdminIcon icon={Filter} size="sm" className="shrink-0" aria-hidden />
 <span>{copy.filter}</span>
 <AdminIcon icon={ChevronDown} size="xs" />
 </>
 )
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
 <div className="px-1 pt-1 pb-2" onKeyDown={(event) => event.stopPropagation()}>
 <p className="mb-1.5 px-0.5 text-[12px] text-muted-foreground">{copy.scope}</p>
 <AdminSegmentedControl
 fullWidth
 size="sm"

 aria-label={copy.scope}
 value={draft.scope}
 onChange={(scope) => setDraft((current) => ({ ...current, scope }))}
 options={scopes}
 />
 </div>
 <div className="px-1 py-2" onKeyDown={(event) => event.stopPropagation()}>
 <p className="mb-1.5 px-0.5 text-[12px] text-muted-foreground">{copy.fields.status}</p>
 <AdminSegmentedControl
 fullWidth
 size="sm"

 aria-label={copy.fields.status}
 value={draft.status}
 onChange={(status) => setDraft((current) => ({ ...current, status }))}
 options={statuses}
 />
 </div>
 <div className="px-1 pt-1 pb-1">
 <div className="mb-1 flex items-center justify-between gap-2 px-0.5">
 <p className="text-[12px] text-muted-foreground">{copy.category}</p>
 {draft.categories.length > 0 ? (
 <button
 type="button"
 className="text-[12px] text-muted-foreground hover:text-foreground"
 onClick={() => setDraft((current) => ({ ...current, categories: [] }))}
 >
 {copy.clear}
 </button>
 ) : null}
 </div>
 <AdminCategoryPickerList
 selectionMode="multiple"
 selectedIds={draft.categories}
 className="admin-filter-picker"
 listClassName="max-h-52"
 options={options}
 onToggle={(id, checked) =>
 setDraft((current) => ({
 ...current,
 categories: checked
 ? [...current.categories, id]
 : current.categories.filter((item) => item !== id),
 }))
 }
 />
 </div>
 </ListToolbarFilterPanel>
 </ListToolbarFilterDropdown>
 )
}
