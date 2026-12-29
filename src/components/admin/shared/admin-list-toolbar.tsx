"use client"

import type { ReactNode } from "react"
import { AdminIcon } from "@/components/admin/shared/admin-icon"
import { RefreshCw } from "@/lib/admin/icons"
import { cn } from "@/lib/utils"
import { adminSurface } from "@/components/admin/shared/admin-surface"
import { AdminToolbarIconTab } from "@/components/admin/shared/admin-toolbar-icon-tab"
import { AdminSearchInput } from "@/components/admin/shared/admin-search-input"
import { AdminActiveFilterChips, type AdminFilterChip } from "@/components/admin/shared/admin-active-filter-chips"
import { formatAdminTime } from "@/lib/admin/format/locale"
import { sharedCopy as copy } from "@/components/admin/shared/copy"

interface AdminListToolbarProps {
  searchValue?: string
  onSearchChange?: (q: string) => void
  searchPlaceholder?: string
  onRefresh?: () => void
  refreshing?: boolean
  refreshDisabled?: boolean
  lastUpdated?: Date
  /** Filter / Date / Select / ⋮ — use list-kit pieces from `@/features/list-kit`. */
  actions?: ReactNode
  filterChips?: AdminFilterChip[]
  onFilterChipRemove?: (key: string) => void
  onFilterClearAll?: () => void
  className?: string
}

/** List page toolbar shell: search, optional refresh, domain actions, active filter chips. */
export function AdminListToolbar({
  searchValue,
  onSearchChange,
  searchPlaceholder,
  onRefresh,
  refreshing = false,
  refreshDisabled = false,
  lastUpdated,
  actions,
  filterChips,
  onFilterChipRemove,
  onFilterClearAll,
  className,
}: AdminListToolbarProps) {
  const refreshTimeOpts = { hour: "2-digit", minute: "2-digit" } as const
  const refreshTooltipLabel = lastUpdated
    ? `Refresh · ${formatAdminTime(lastUpdated, refreshTimeOpts)}`
    : "Refresh"

  const searchInput =
    onSearchChange != null ? (
      <AdminSearchInput
        value={searchValue}
        onChange={onSearchChange}
        placeholder={searchPlaceholder}
        className="min-w-0 flex-1 max-w-none"
      />
    ) : null

  const searchRowClass =
    "admin-list-toolbar-search-row flex min-w-0 flex-1 items-center gap-2 max-lg:w-full lg:max-w-xs"

  return (
    <div className={cn("flex flex-col gap-2 overflow-visible", className)}>
      <div className="admin-list-toolbar-row relative z-[1] flex flex-wrap items-center gap-2 overflow-visible">
        {searchInput != null || onRefresh != null ? (
          <div className={searchRowClass}>
            {searchInput}
            {onRefresh != null ? (
              <button
                type="button"
                className="inline-flex h-8 shrink-0 items-center justify-center gap-1.5 rounded-md px-2.5 text-caption-1-medium text-muted-foreground transition-colors hover:bg-[var(--bg-base-hover)] hover:text-foreground disabled:pointer-events-none disabled:opacity-50 lg:hidden"
                disabled={refreshDisabled}
                onClick={onRefresh}
 aria-label={copy.refresh}
 title={
 lastUpdated
 ? `Last refreshed ${formatAdminTime(lastUpdated, refreshTimeOpts)}`
 : copy.refresh
 }
 >
 <AdminIcon icon={RefreshCw} size="sm" className={cn(refreshing && "animate-spin")} />
 {copy.refresh}
              </button>
            ) : null}
          </div>
        ) : null}

        <div className={adminSurface.listToolbarActions}>
          {actions}
          {onRefresh != null ? (
            <AdminToolbarIconTab
              icon={RefreshCw}
              label={refreshTooltipLabel}
              disabled={refreshDisabled}
              iconClassName={cn(refreshing && "animate-spin")}
              onClick={onRefresh}
            />
          ) : null}
        </div>
      </div>
      {filterChips != null && onFilterChipRemove != null ? (
        <AdminActiveFilterChips
          chips={filterChips}
          onRemove={onFilterChipRemove}
          onClearAll={onFilterClearAll}
        />
      ) : null}
    </div>
  )
}
