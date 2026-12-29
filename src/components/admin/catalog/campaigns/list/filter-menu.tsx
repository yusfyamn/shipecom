"use client"

import { useState } from "react"
import { ChevronDown, Filter } from "@/lib/admin/icons"
import { AdminIcon } from "@/components/admin/shared/admin-icon"
import { ChoiceCards } from "@/components/admin/catalog/campaigns/form/choice-cards"
import {
 ListToolbarFilterDropdown,
 ListToolbarFilterPanel,
 ListToolbarFilterPanelFooter,
} from "@/features/list-kit/list-toolbar"
import { catalogCopy } from "@/features/catalog/copy"

const copy = catalogCopy.campaigns

const statusOptions = [
 { value: "all", label: copy.statusAll },
 { value: "active", label: catalogCopy.status.active },
 { value: "scheduled", label: catalogCopy.status.scheduled },
 { value: "expired", label: catalogCopy.status.expired },
 { value: "disabled", label: catalogCopy.status.disabled },
]

export function CampaignFilterMenu({
 status,
 disabled,
 onApply,
}: {
 status: string
 disabled?: boolean
 onApply: (status: string) => void
}) {
 const [open, setOpen] = useState(false)
 const [draft, setDraft] = useState(status)

 function openMenu(next: boolean) {
 if (next) setDraft(status)
 setOpen(next)
 }

 const dirty = draft !== status
 const active = status !== "all"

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
 <div className="px-1 py-2" onKeyDown={(event) => event.stopPropagation()}>
 <p className="mb-1.5 px-0.5 text-[12px] text-muted-foreground">{copy.filterStatus}</p>
          <ChoiceCards
            name="campaign-filter-status"
            label={copy.filterStatus}
            value={draft}
            onChange={setDraft}
            choices={statusOptions}
          />
 </div>
 </ListToolbarFilterPanel>
 </ListToolbarFilterDropdown>
 )
}
