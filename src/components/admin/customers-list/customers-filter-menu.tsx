"use client"

import { useState } from "react"
import { AdminIcon } from "@/components/admin/shared/admin-icon"
import { AdminSegmentedControl } from "@/components/admin/shared/admin-segmented-control"
import {
  AdminFilterField,
  adminFilterControlClass,
} from "@/components/admin/shared/admin-filter-panel"
import {
  ListToolbarFilterDropdown,
  ListToolbarFilterPanel,
  ListToolbarFilterPanelFooter,
} from "@/features/list-kit/list-toolbar"
import type { AdminCustomersListScope, AdminCustomersSegment } from "@/features/customers/filters"
import { ChevronDown, Filter } from "@/lib/admin/icons"
import { Input } from "@/components/ui/input"
import { customerCopy as copy } from "@/features/customers/copy"

const CUSTOMER_SCOPE_OPTIONS = [
 { value: "active" as const, label: "Active" },
 { value: "archived" as const, label: "Archived" },
]

const CUSTOMER_SEGMENT_OPTIONS = [
 { value: "all" as const, label: "All" },
 { value: "registered" as const, label: "Registered" },
 { value: "guest" as const, label: "Guest" },
]

export type CustomersFilterApply = {
 scope: AdminCustomersListScope
 segment: AdminCustomersSegment
 minOrders: string
}

type Props = {
 scope: AdminCustomersListScope
 segment: AdminCustomersSegment
 minOrders: string
 disabled?: boolean
 onApply: (next: CustomersFilterApply) => void
}

function filterSummary(
 scope: AdminCustomersListScope,
 segment: AdminCustomersSegment,
 minOrders: string,
): string | null {
 const parts: string[] = []
 if (scope === "archived") parts.push("Archived")
 if (segment === "registered") parts.push("Registered")
 if (segment === "guest") parts.push("Guest")
 if (minOrders.trim()) parts.push(`Min ${minOrders.trim()} orders`)
 return parts.length ? parts.join(" · ") : null
}

export function CustomersFilterMenu({ scope, segment, minOrders, disabled, onApply }: Props) {
 const [open, setOpen] = useState(false)
 const [draft, setDraft] = useState({ scope, segment, minOrders })

 const openMenu = (next: boolean) => {
 if (next) setDraft({ scope, segment, minOrders })
 setOpen(next)
 }

 const apply = () => {
 setOpen(false)
 onApply(draft)
 }

 const active = scope === "archived" || segment !== "all" || Boolean(minOrders.trim())
 const draftDirty = draft.scope !== scope || draft.segment !== segment || draft.minOrders !== minOrders
 const summary = filterSummary(scope, segment, minOrders)
  const tooltipLabel = summary ?? "Customer filters"

  return (
    <ListToolbarFilterDropdown
      open={open}
      onOpenChange={openMenu}
      active={active}
      disabled={disabled}
      ariaLabel={summary ? tooltipLabel : "Filter"}
      trigger={
        summary ? (
          <>
            <span className="max-w-[9.5rem] truncate">{summary}</span>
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
            applyDisabled={!draftDirty}
            onCancel={() => setOpen(false)}
            onApply={apply}
          />
        }
      >
        <div className="space-y-3 p-2" onKeyDown={(e) => e.stopPropagation()}>
          <div>
            <p className="mb-1.5 text-[12px] text-muted-foreground">{copy.list}</p>
            <AdminSegmentedControl
              fullWidth
              size="sm"
             
              aria-label={copy.scope}
              value={draft.scope}
              onChange={(next) => setDraft((d) => ({ ...d, scope: next }))}
              options={CUSTOMER_SCOPE_OPTIONS}
            />
 </div>
 <div>
 <p className="mb-1.5 text-[12px] text-muted-foreground">{copy.account}</p>
 <AdminSegmentedControl
 fullWidth
 size="sm"
 aria-label={copy.account}
 value={draft.segment}
 onChange={(next) => setDraft((d) => ({ ...d, segment: next }))}
 options={CUSTOMER_SEGMENT_OPTIONS}
 />
 </div>
 <AdminFilterField label={copy.minOrders}>
            <Input
              type="number"
              min={0}
              placeholder={copy.minOrdersPlaceholder}
              value={draft.minOrders}
              onChange={(e) => setDraft((d) => ({ ...d, minOrders: e.target.value }))}
              className={adminFilterControlClass}
            />
          </AdminFilterField>
        </div>
      </ListToolbarFilterPanel>
    </ListToolbarFilterDropdown>
  )
}
