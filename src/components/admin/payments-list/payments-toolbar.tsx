"use client"

import type { MutableRefObject } from "react"
import { AdminListToolbar } from "@/components/admin/shared/admin-list-toolbar"
import type { AdminPaymentsFilters } from "@/features/payments/filters"

type Props = {
  filters: AdminPaymentsFilters
 filtersRef: MutableRefObject<AdminPaymentsFilters>
 refreshing: boolean
  lastUpdated: Date
  onNavigate: (next: AdminPaymentsFilters) => void
  onRefresh: () => void
  onResetFilters: () => void
}

export function PaymentsToolbar({
  filters,
 filtersRef,
 refreshing,
  lastUpdated,
  onNavigate,
  onRefresh,
  onResetFilters,
}: Props) {
  return (
    <AdminListToolbar
      searchValue={filters.q}
      onSearchChange={(q) => onNavigate({ ...filtersRef.current, q, page: 1 })}
      searchPlaceholder="Search record #, name, or email…"
 onRefresh={onRefresh}
 refreshing={refreshing}
      lastUpdated={lastUpdated}
      onFilterClearAll={onResetFilters}
    />
  )
}
