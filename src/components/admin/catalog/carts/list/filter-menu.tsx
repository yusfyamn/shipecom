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

const copy = catalogCopy.abandonedCarts

type Draft = { kind: string; reminder: string }

const kindOptions = [
 { value: "all", label: copy.kindAll },
 { value: "registered", label: catalogCopy.status.registered },
 { value: "guest", label: catalogCopy.status.guest },
 { value: "anonymous", label: catalogCopy.status.anonymous },
]
const reminderOptions = [
 { value: "all", label: copy.reminderAll },
 { value: "awaiting", label: catalogCopy.status.awaiting },
 { value: "sent", label: catalogCopy.status.sent },
]

export function CartFilterMenu({
 filters,
 disabled,
 onApply,
}: {
 filters: CatalogFilters
 disabled?: boolean
 onApply: (next: Draft) => void
}) {
 const [open, setOpen] = useState(false)
 const [draft, setDraft] = useState<Draft>({ kind: filters.status, reminder: filters.scope })

 function openMenu(next: boolean) {
 if (next) setDraft({ kind: filters.status, reminder: filters.scope })
 setOpen(next)
 }

 const dirty = draft.kind !== filters.status || draft.reminder !== filters.scope
 const active = filters.status !== "all" || filters.scope !== "active"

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
 <div className="flex flex-col gap-2 px-1 py-2" onKeyDown={(event) => event.stopPropagation()}>
 <div>
 <p className="mb-1.5 px-0.5 text-[12px] text-muted-foreground">{copy.filterKind}</p>
 <AdminSegmentedControl
 fullWidth
 size="sm"

 aria-label={copy.filterKind}
 value={draft.kind}
 onChange={(kind) => setDraft((current) => ({ ...current, kind }))}
 options={kindOptions}
 />
 </div>
 <div>
 <p className="mb-1.5 px-0.5 text-[12px] text-muted-foreground">{copy.filterReminder}</p>
 <AdminSegmentedControl
 fullWidth
 size="sm"

 aria-label={copy.filterReminder}
 value={draft.reminder === "active" ? "all" : draft.reminder}
 onChange={(reminder) => setDraft((current) => ({ ...current, reminder }))}
 options={reminderOptions}
 />
 </div>
 </div>
 </ListToolbarFilterPanel>
 </ListToolbarFilterDropdown>
 )
}
