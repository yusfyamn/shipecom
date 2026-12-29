"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { useListNavigation, useListRowSelection } from "@/features/list-kit"
import type { AdminFilterChip } from "@/components/admin/shared/admin-active-filter-chips"
import {
  ADMIN_CUSTOMERS_PAGE_SIZE,
  adminCustomersFiltersToHref,
  emptyCustomerFilters,
  hasActiveCustomerFilters,
  type AdminCustomersFilters,
} from "@/features/customers/filters"
import type { AdminCustomersListProps } from "@/features/customers/types"
import {
  archiveCustomerAction,
  bulkArchiveCustomersAction,
  bulkDeleteCustomersAction,
  deleteCustomerAction,
} from "@/features/customers/actions"
import { toast } from "sonner"
import { formatAdminDate } from "@/lib/admin/format/locale"
import { customerCopy as copy } from "@/features/customers/copy"

export function useCustomersListController({ initialFilters, initialData }: AdminCustomersListProps) {
  const toHref = useCallback((next: AdminCustomersFilters) => adminCustomersFiltersToHref(next), [])
  const resetSelectionRef = useRef<() => void>(() => {})
  const nav = useListNavigation({
    initialFilters,
    initialData: { rows: initialData.customers, total: initialData.total },
    toHref,
    pageSize: ADMIN_CUSTOMERS_PAGE_SIZE,
    onFiltersIdentityChange: () => resetSelectionRef.current(),
  })
 const [bulkSaving, setBulkSaving] = useState(false)
  const [archiveConfirmOpen, setArchiveConfirmOpen] = useState(false)
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false)
  const [singleArchiveId, setSingleArchiveId] = useState<string | null>(null)
  const [singleDeleteId, setSingleDeleteId] = useState<string | null>(null)

 const {
 resetSelection,
 setSelectedIds,
 ...selection
 } = useListRowSelection(nav.rows)
 useEffect(() => {
 resetSelectionRef.current = resetSelection
 })

 const { filters, navigateFilters, refresh, loading, isPending, refreshing, lastUpdated, totalPages, rows, total } = nav
 const hasActiveFilter = hasActiveCustomerFilters(filters)

 // Spend only adds up inside one currency, so mixed selections keep the first one.
 const selectedCurrency = selection.selectedRows.find((customer) => customer.currencyCode)?.currencyCode ?? undefined
 const selectedTotalSpent = selection.selectedRows
 .filter((customer) => customer.currencyCode === selectedCurrency)
 .reduce((sum, customer) => sum + customer.totalSpent, 0)

 const resetFilters = useCallback(() => {
 navigateFilters(emptyCustomerFilters())
 }, [navigateFilters])

  const filterChips = useMemo((): AdminFilterChip[] => {
    const chips: AdminFilterChip[] = []
 if (filters.dateFrom) chips.push({ key: "dateFrom", label: `From: ${formatAdminDate(filters.dateFrom)}` })
 if (filters.dateTo) chips.push({ key: "dateTo", label: `To: ${formatAdminDate(filters.dateTo)}` })
    if (filters.minOrders) chips.push({ key: "minOrders", label: `Min. ${filters.minOrders} order` })
    if (filters.scope === "archived") chips.push({ key: "scope", label: "Archived" })
    if (filters.segment === "registered") chips.push({ key: "segment", label: "Registered" })
 if (filters.segment === "guest") chips.push({ key: "segment", label: "Guest" })
 return chips
  }, [filters.dateFrom, filters.dateTo, filters.minOrders, filters.scope, filters.segment])

  const handleFilterChipRemove = useCallback(
    (key: string) => {
      const patch: Partial<AdminCustomersFilters> = { page: 1 }
      if (key === "dateFrom") patch.dateFrom = ""
      if (key === "dateTo") patch.dateTo = ""
      if (key === "minOrders") patch.minOrders = ""
      if (key === "scope") patch.scope = "active"
 if (key === "segment") patch.segment = "all"
 navigateFilters({ ...filters, ...patch })
 },
 [filters, navigateFilters],
 )

 const afterCustomerMutation = useCallback(
 (id: string) => {
 setSelectedIds((prev) => {
        if (!prev.has(id)) return prev
        const next = new Set(prev)
        next.delete(id)
        return next
      })
 refresh()
 },
 [refresh, setSelectedIds],
 )

  const handleArchiveCustomer = useCallback(
    async (id: string) => {
      try {
        const result = await archiveCustomerAction(id)
        if (!result.ok) throw new Error()
 toast.success(copy.archived)
 afterCustomerMutation(id)
 } catch {
 toast.error(copy.archiveFailed)
      }
    },
    [afterCustomerMutation],
  )

  const handleDeleteCustomer = useCallback(
    async (id: string) => {
      try {
        const result = await deleteCustomerAction(id)
        if (!result.ok) throw new Error()
 toast.success(copy.deleted)
 afterCustomerMutation(id)
 } catch {
 toast.error(copy.deleteFailed)
      }
    },
    [afterCustomerMutation],
  )

  const bulkArchive = useCallback(async () => {
    if (!selection.someSelected) return
    setBulkSaving(true)
    setArchiveConfirmOpen(false)
    try {
      const result = await bulkArchiveCustomersAction([...selection.selectedIds])
      if (!result.ok) throw new Error()
 toast.success(copy.bulkArchived(selection.selectedIds.size))
 selection.clearSelection()
 refresh()
 } catch {
 toast.error(copy.bulkArchiveFailed)
    } finally {
      setBulkSaving(false)
    }
 }, [refresh, selection])

 const bulkDelete = useCallback(async () => {
    if (!selection.someSelected) return
    setBulkSaving(true)
    setDeleteConfirmOpen(false)
    try {
      const result = await bulkDeleteCustomersAction([...selection.selectedIds])
      if (!result.ok) throw new Error()
 toast.success(copy.bulkDeleted(selection.selectedIds.size))
 selection.clearSelection()
 refresh()
 } catch {
 toast.error(copy.bulkDeleteFailed)
    } finally {
      setBulkSaving(false)
    }
  }, [refresh, selection])

 return {
 resetSelection,
 setSelectedIds,
 filters,
 customers: rows,
 total,
    loading,
    isPending,
    refreshing,
 lastUpdated,
 bulkSaving,
    archiveConfirmOpen,
    setArchiveConfirmOpen,
    deleteConfirmOpen,
    setDeleteConfirmOpen,
    singleArchiveId,
    setSingleArchiveId,
    singleDeleteId,
    setSingleDeleteId,
 hasActiveFilter,
 totalPages,
 filterChips,
 selectedTotalSpent,
 selectedCurrency,
 navigateFilters,
    refresh,
    resetFilters,
 handleFilterChipRemove,
 handleArchiveCustomer,
    handleDeleteCustomer,
    bulkArchive,
    bulkDelete,
    ...selection,
  }
}
