"use client"

import type { Dispatch, SetStateAction } from "react"
import { AdminIcon } from "@/components/admin/shared/admin-icon"
import { AdminCategoryPickerList } from "@/components/admin/shared/admin-category-picker-list"
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible"
import { ChevronDown } from "@/lib/admin/icons"
import { ORDER_STATUS_FILTER_OPTIONS } from "@/features/orders/status"
import { orderStatusFilterValues, toggleOrderStatusFilter } from "@/features/orders/filters"
import { cn } from "@/lib/utils"
import type { OrderStatusFilterApply } from "./order-status-filter-menu"
import { orderCopy as copy } from "@/features/orders/copy"

export function OrderStatusFilterCollapsible({
  statusOpen,
  setStatusOpen,
  selectedStatuses,
  statusActive,
  draftStatus,
  onDraftStatus,
}: {
  statusOpen: boolean
  setStatusOpen: (open: boolean) => void
  selectedStatuses: string[]
  statusActive: boolean
  draftStatus: string
  onDraftStatus: (status: string) => void
}) {
  return (
    <div className="px-1 pt-1 pb-1">
      <Collapsible open={statusOpen} onOpenChange={setStatusOpen}>
        <div
          className="overflow-hidden rounded-lg border"
          style={{ backgroundColor: "var(--bg-field)", borderColor: "var(--border-base)" }}
        >
          <div className={cn("flex items-center gap-2 px-2", statusOpen && "border-b border-[var(--border-base)]")}>
            <CollapsibleTrigger
              type="button"
              className="flex h-8 min-w-0 flex-1 items-center gap-1.5 text-left outline-none focus-visible:ring-0"
            >
              <span className="text-[12px] text-muted-foreground">{copy.filters.status}</span>
              {selectedStatuses.length > 0 ? (
                <span className="text-[12px] tabular-nums text-foreground">{selectedStatuses.length}</span>
              ) : null}
              <AdminIcon
                icon={ChevronDown}
                size="xs"
                className={cn("ml-auto text-muted-foreground transition-transform duration-200", statusOpen && "rotate-180")}
              />
            </CollapsibleTrigger>
            {statusActive ? (
              <button
                type="button"
                className="shrink-0 text-[12px] text-muted-foreground hover:text-foreground"
                onClick={() => onDraftStatus("all")}
              >
 {copy.filters.clear}
 </button>
            ) : null}
          </div>
          <CollapsibleContent keepMounted className="admin-filter-collapsible-panel">
            <AdminCategoryPickerList
              surface="menu"
              selectionMode="multiple"
              selectedIds={selectedStatuses}
              className="!rounded-none !border-0 bg-transparent"
              listClassName="max-h-44"
              options={ORDER_STATUS_FILTER_OPTIONS.map((option) => ({
                id: option.value,
                label: option.label,
                depth: 0,
              }))}
              onToggle={(id, checked) => {
                const has = orderStatusFilterValues(draftStatus).some((v) => v === id)
                if (checked === has) return
                onDraftStatus(toggleOrderStatusFilter(draftStatus, id))
              }}
            />
          </CollapsibleContent>
        </div>
      </Collapsible>
    </div>
  )
}

export function OrderAmountFilter({
  draft,
  setDraft,
}: {
  draft: OrderStatusFilterApply
  setDraft: Dispatch<SetStateAction<OrderStatusFilterApply>>
}) {
  return (
    <div className="px-1.5 pt-1 pb-2" onKeyDown={(e) => e.stopPropagation()}>
      <p className="mb-1.5 text-[12px] text-muted-foreground">{copy.filters.amount}</p>
      <div className="flex items-center gap-1.5">
        <input
          inputMode="numeric"
          value={draft.amountMin}
 placeholder={copy.filters.min}
 aria-label={copy.filters.minAmount}
          className="h-8 w-full rounded-md border border-input bg-background px-2 text-[13px]"
          onChange={(e) => {
            const next = e.target.value.replace(/\D/g, "")
            setDraft((d) => ({ ...d, amountMin: next }))
          }}
        />
        <span className="text-muted-foreground">–</span>
        <input
          inputMode="numeric"
          value={draft.amountMax}
 placeholder={copy.filters.max}
 aria-label={copy.filters.maxAmount}
          className="h-8 w-full rounded-md border border-input bg-background px-2 text-[13px]"
          onChange={(e) => {
            const next = e.target.value.replace(/\D/g, "")
            setDraft((d) => ({ ...d, amountMax: next }))
          }}
        />
      </div>
    </div>
  )
}
