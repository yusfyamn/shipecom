"use client"

import { useState } from "react"
import { AdminIcon } from "@/components/admin/shared/admin-icon"
import { AdminSegmentedControl } from "@/components/admin/shared/admin-segmented-control"
import {
  ListToolbarFilterDropdown,
  ListToolbarFilterPanel,
  ListToolbarFilterPanelFooter,
} from "@/features/list-kit/list-toolbar"
import { ChevronDown, Filter } from "@/lib/admin/icons"
import { orderStatusLabel } from "@/features/orders/status"
import {
  adminOrdersScopeLabel,
  isOrdersScopeFilterActive,
  orderStatusFilterValues,
  type AdminOrdersListScope,
} from "@/features/orders/filters"
import { ORDER_CUSTOMER_TYPE_OPTIONS, ORDER_SCOPE_OPTIONS } from "./constants"
import { OrderAmountFilter, OrderStatusFilterCollapsible } from "./order-filter-fields"
import { orderCopy as copy } from "@/features/orders/copy"

export type OrderStatusFilterApply = {
  scope: AdminOrdersListScope
  status: string
  amountMin: string
  amountMax: string
  customerType: "all" | "individual" | "corporate"
}

type Props = {
  scope: AdminOrdersListScope
  status: string
  amountMin: string
  amountMax: string
  customerType: "all" | "individual" | "corporate"
  disabled?: boolean
  onApply: (next: OrderStatusFilterApply) => void
}

export function OrderStatusFilterMenu({
  scope,
  status,
  amountMin,
  amountMax,
  customerType,
  disabled,
  onApply,
}: Props) {
  const [open, setOpen] = useState(false)
  const [statusOpen, setStatusOpen] = useState(false)
  const [draft, setDraft] = useState({ scope, status, amountMin, amountMax, customerType })

  const openMenu = (next: boolean) => {
    if (next) {
      setDraft({ scope, status, amountMin, amountMax, customerType })
      setStatusOpen(orderStatusFilterValues(status).length > 0)
    }
    setOpen(next)
  }

  const apply = () => {
    setOpen(false)
    onApply(draft)
  }

  const selectedStatuses = orderStatusFilterValues(draft.status)
  const scopeActive = isOrdersScopeFilterActive(scope)
  const statusActive = orderStatusFilterValues(status).length > 0
  const detailActive = Boolean(amountMin || amountMax) || customerType !== "all"
  const draftDirty =
    draft.scope !== scope ||
    draft.status !== status ||
    draft.amountMin !== amountMin ||
    draft.amountMax !== amountMax ||
    draft.customerType !== customerType
  const active = scopeActive || statusActive || detailActive
  const singleStatus = orderStatusFilterValues(status).length === 1 ? orderStatusFilterValues(status)[0] : undefined
  const statusCount = orderStatusFilterValues(status).length
  const statusTrigger = singleStatus
    ? orderStatusLabel(singleStatus)
    : statusCount > 1
      ? `${statusCount} statuses`
      : null
  const triggerLabel = statusTrigger ?? (scopeActive ? adminOrdersScopeLabel(scope) : null)
  const tooltipLabel =
    selectedStatuses.length > 0
      ? `Status: ${selectedStatuses.map((value) => orderStatusLabel(value)).join(", ")}`
      : scopeActive
        ? `Scope: ${adminOrdersScopeLabel(scope)}`
        : "Order filter"

  return (
    <ListToolbarFilterDropdown
      open={open}
      onOpenChange={openMenu}
      active={active}
      disabled={disabled}
      ariaLabel={triggerLabel ? tooltipLabel : copy.filters.filter}
      trigger={
        triggerLabel ? (
          <>
            <span className="max-w-[9.5rem] truncate">{triggerLabel}</span>
            <AdminIcon icon={ChevronDown} size="xs" />
          </>
        ) : (
          <>
            <AdminIcon icon={Filter} size="sm" className="shrink-0" aria-hidden />
            <span>{copy.filters.filter}</span>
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
        <div className="px-1 pt-1 pb-2" onKeyDown={(e) => e.stopPropagation()}>
          <p className="mb-1.5 px-0.5 text-[12px] text-muted-foreground">{copy.filters.scope}</p>
          <AdminSegmentedControl
            fullWidth
            size="sm"
           
            aria-label={copy.filters.orderScope}
            value={draft.scope}
            onChange={(next) => setDraft((d) => ({ ...d, scope: next }))}
            options={ORDER_SCOPE_OPTIONS}
          />
        </div>
        <div className="px-1 py-2" onKeyDown={(e) => e.stopPropagation()}>
          <p className="mb-1.5 px-0.5 text-[12px] text-muted-foreground">{copy.filters.customer}</p>
          <AdminSegmentedControl
            fullWidth
            size="sm"
           
            aria-label={copy.filters.customerType}
            value={draft.customerType}
            onChange={(next) => setDraft((d) => ({ ...d, customerType: next }))}
            options={ORDER_CUSTOMER_TYPE_OPTIONS}
          />
        </div>
        <OrderStatusFilterCollapsible
          statusOpen={statusOpen}
          setStatusOpen={setStatusOpen}
          selectedStatuses={selectedStatuses}
          statusActive={statusActive}
          draftStatus={draft.status}
          onDraftStatus={(nextStatus) => setDraft((d) => ({ ...d, status: nextStatus }))}
        />
        <OrderAmountFilter draft={draft} setDraft={setDraft} />
      </ListToolbarFilterPanel>
    </ListToolbarFilterDropdown>
  )
}
