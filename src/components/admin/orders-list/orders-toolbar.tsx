"use client"

import type { MutableRefObject } from "react"
import { Download, Plus } from "@/lib/admin/icons"
import { orderCopy as copy } from "@/features/orders/copy"
import { AdminIcon } from "@/components/admin/shared/admin-icon"
import { AdminListToolbar } from "@/components/admin/shared/admin-list-toolbar"
import { AdminToolbarPrimaryIconTab } from "@/components/admin/shared/admin-toolbar-icon-tab"
import { OrderListFilterToolbar } from "@/components/admin/orders-list/filters/order-list-filter-toolbar"
import {
  ListToolbarMoreMenu,
  ListToolbarSelectTab,
} from "@/features/list-kit/list-toolbar"
import { DropdownMenuItem } from "@/components/ui/dropdown-menu"
import type { AdminFilterChip } from "@/components/admin/shared/admin-active-filter-chips"
import type { AdminOrdersFilters } from "@/features/orders/filters"
import { AdminTabs } from "@/components/admin/shared/admin-surface"

type Props = {
  filters: AdminOrdersFilters
  filtersRef: MutableRefObject<AdminOrdersFilters>
  loading: boolean
  isPending: boolean
  refreshing: boolean
  lastUpdated: Date
  isArchivedList: boolean
  selectMode: boolean
  filterChips: AdminFilterChip[]
  onNavigate: (next: AdminOrdersFilters) => void
  onRefresh: () => void
  onResetFilters: () => void
  onFilterChipRemove: (key: string) => void
  onToggleSelectMode: () => void
  onOpenCreate: () => void
  onOpenExport: () => void
}

export function OrdersToolbar({
  filters,
  filtersRef,
  loading,
  isPending,
  refreshing,
  lastUpdated,
  isArchivedList,
  selectMode,
  filterChips,
  onNavigate,
  onRefresh,
  onResetFilters,
  onFilterChipRemove,
  onToggleSelectMode,
  onOpenCreate,
  onOpenExport,
}: Props) {
  // A refresh re-reads the same page, so the buttons stay as they are. Locking
 // them for the request is what makes the row flicker.
 const disabled = loading || (isPending && !refreshing)

  return (
    <AdminListToolbar
      searchValue={filters.q}
      onSearchChange={(q) => onNavigate({ ...filtersRef.current, q, page: 1 })}
      searchPlaceholder="Search order ID or email…"
 onRefresh={onRefresh}
 refreshing={refreshing}
      lastUpdated={lastUpdated}
      filterChips={filterChips}
      onFilterChipRemove={onFilterChipRemove}
      onFilterClearAll={onResetFilters}
      actions={
        <>
          <OrderListFilterToolbar filters={filters} disabled={disabled} onNavigate={onNavigate} />
          {!isArchivedList ? (
            <AdminTabs className="gap-2">
              <ListToolbarSelectTab
                selectMode={selectMode}
                disabled={disabled}
                onToggle={onToggleSelectMode}
                ariaLabelSelect="Select orders"
                ariaLabelCancel="Cancel selection"
              />
            </AdminTabs>
          ) : null}
          {!isArchivedList ? (
            <AdminToolbarPrimaryIconTab
              icon={Plus}
              label={copy.manualOrder}
              disabled={disabled}
              onClick={onOpenCreate}
            />
          ) : null}
          {!isArchivedList ? (
            <ListToolbarMoreMenu disabled={disabled}>
              <DropdownMenuItem className="gap-2.5 text-[13px]" onClick={onOpenExport}>
                <AdminIcon icon={Download} size="sm" className="shrink-0 opacity-70" aria-hidden />
 {copy.exportAction}
 </DropdownMenuItem>
            </ListToolbarMoreMenu>
          ) : null}
        </>
      }
    />
  )
}
