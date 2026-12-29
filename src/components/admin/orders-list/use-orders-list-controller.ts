"use client"

import { useCallback, useEffect, useMemo, useRef, useState, type Dispatch, type MutableRefObject, type SetStateAction } from "react"
import { toast } from "sonner"
import { useListNavigation, useListRowSelection } from "@/features/list-kit"
import { orderCopy as copy } from "@/features/orders/copy"
import {
 archiveOrderAction,
 bulkArchiveOrdersAction,
 deleteOrderAction,
 updateOrderStatusAction,
} from "@/features/orders/actions"
import {
 adminOrdersFiltersToHref,
 hasActiveOrderFilters,
 type AdminOrdersFilters,
} from "@/features/orders/filters"
import type { AdminOrdersSummary } from "@/features/orders/types"
import {
 DEFAULT_ORDERS_SORT,
 ORDERS_SORT_DEFAULT_DIR,
 type AdminOrdersSortField,
} from "@/features/orders/sort"
import type { OrderRow } from "@/features/orders/row"
import { applyFilterChipRemove, buildOrderFilterChips, emptyOrderFilters } from "./orders-filter-chips"
import { ORDERS_PAGE_SIZE } from "./constants"
import type { AdminOrdersListProps } from "./types"

/**
 * One hook for the orders list. Navigation, row selection, the confirm dialogs,
 * and the mutations all read each other's state, so splitting them only moves
 * the same values across files. "Delete" archives: orders are never hard-deleted.
 */
export function useOrdersListController(props: AdminOrdersListProps) {
 const resetSelectionRef = useRef<() => void>(() => {})
 const nav = useOrdersNavigation(props, resetSelectionRef)

 const {
 selectedIds,
 setSelectedIds,
 selectMode,
 setSelectMode,
 toggleSelect,
 selectAll,
 clearSelection,
 resetSelection,
 allSelected,
 someSelected,
 } = useListRowSelection(nav.orders)

 useEffect(() => {
 resetSelectionRef.current = resetSelection
 })

 const dialogs = useOrderDialogs(selectedIds, someSelected, clearSelection, nav.refresh)
 const mutations = useOrderMutations(nav.orders, nav.refresh, setSelectedIds)

 return {
 ...nav,
 ...dialogs,
 ...mutations,
 selectMode,
 setSelectMode,
 toggleSelect,
 selectAll,
 clearSelection,
 allSelected,
 someSelected,
 selectedIds,
 }
}

function useOrdersNavigation(
 { initialFilters, initialData }: AdminOrdersListProps,
 resetSelectionRef: MutableRefObject<() => void>,
) {
 const toHref = useCallback((next: AdminOrdersFilters) => adminOrdersFiltersToHref(next), [])
 const initialRows = initialData.orders as unknown as OrderRow[]
 const nav = useListNavigation<AdminOrdersFilters, OrderRow>({
 initialFilters,
 initialData: { rows: initialRows, total: initialData.total },
 toHref,
 pageSize: ORDERS_PAGE_SIZE,
 onFiltersIdentityChange: () => resetSelectionRef.current(),
 })
 const [summary, setSummary] = useState<AdminOrdersSummary>(initialData.summary)
 const summarySyncKey = useMemo(
 () => `${initialData.total}:${initialData.summary.archivedCount}`,
 [initialData],
 )

 const [seenSummaryKey, setSeenSummaryKey] = useState(summarySyncKey)
 if (seenSummaryKey !== summarySyncKey) {
 setSeenSummaryKey(summarySyncKey)
 setSummary(initialData.summary)
 }

 const { filters, filtersRef, navigateFilters, rows, total, loading, isPending, refreshing, lastUpdated, totalPages, refresh, setFilters } = nav
 const resetFilters = useCallback(() => navigateFilters(emptyOrderFilters()), [navigateFilters])

 const handleSortColumn = useCallback(
 (field: AdminOrdersSortField) => {
 const current = filtersRef.current
 const nextDir =
 current.sortBy === field
 ? current.sortDir === "asc"
 ? "desc"
 : "asc"
 : ORDERS_SORT_DEFAULT_DIR[field]
 const next = { ...current, sortBy: field, sortDir: nextDir, page: 1 }
 setFilters(next)
 navigateFilters(next)
 },
 [filtersRef, navigateFilters, setFilters],
 )

 const handleFilterChipRemove = useCallback(
 (key: string) => {
 const next = applyFilterChipRemove(filters, key)
 if (next === "sort-reset") {
 navigateFilters({ ...filters, ...DEFAULT_ORDERS_SORT, page: 1 })
 return
 }
 navigateFilters(next)
 },
 [filters, navigateFilters],
 )

 const isArchivedList = filters.scope === "archived"
 const hasActiveFilter = hasActiveOrderFilters(filters)
 const filterChips = useMemo(() => buildOrderFilterChips(filters), [filters])

 const isOverviewActive =
 filters.scope === "active" &&
 filters.status === "all" &&
 filters.paymentStatus === "all" &&
 !filters.dateFrom &&
 !filters.dateTo &&
 !filters.amountMin &&
 !filters.amountMax &&
 filters.customerType === "all" &&
 !filters.q.trim()

 return {
 orders: rows,
 summary,
 total,
 filters,
 filtersRef,
 loading,
 isPending,
 refreshing,
 lastUpdated,
 isArchivedList,
 hasActiveFilter,
 filterChips,
 totalPages,
 isOverviewActive,
 navigateFilters,
 refresh,
 resetFilters,
 handleSortColumn,
 handleFilterChipRemove,
 }
}

function useOrderDialogs(
 selectedIds: Set<string>,
 someSelected: boolean,
 clearSelection: () => void,
 refresh: () => void,
) {
 const [createOrderOpen, setCreateOrderOpen] = useState(false)
 const [exportOpen, setExportOpen] = useState(false)
 const [bulkSaving, setBulkSaving] = useState(false)
 const [archiveConfirmOpen, setArchiveConfirmOpen] = useState(false)
 const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false)
 const [singleArchiveId, setSingleArchiveId] = useState<string | null>(null)
 const [singleDeleteId, setSingleDeleteId] = useState<string | null>(null)

 const runBulk = useCallback(
 async (confirm: "archive" | "delete") => {
 if (!someSelected) return
 setBulkSaving(true)
 if (confirm === "archive") setArchiveConfirmOpen(false)
 else setDeleteConfirmOpen(false)
 try {
 // Both paths archive. Orders are not hard-deleted; the two labels only
 // differ in the toast the shopper sees.
 const result = await bulkArchiveOrdersAction([...selectedIds])
 if (!result.ok) throw new Error()
 toast.success(confirm === "archive" ? copy.bulkArchived(selectedIds.size) : copy.bulkRemoved(selectedIds.size))
 clearSelection()
 refresh()
 } catch {
 toast.error(confirm === "archive" ? copy.bulkArchiveFailed : copy.bulkDeleteFailed)
 } finally {
 setBulkSaving(false)
 }
 },
 [someSelected, selectedIds, clearSelection, refresh],
 )

 const bulkArchive = useCallback(() => runBulk("archive"), [runBulk])
 const bulkDelete = useCallback(() => runBulk("delete"), [runBulk])

 return {
 createOrderOpen,
 setCreateOrderOpen,
 exportOpen,
 setExportOpen,
 bulkSaving,
 archiveConfirmOpen,
 setArchiveConfirmOpen,
 deleteConfirmOpen,
 setDeleteConfirmOpen,
 singleArchiveId,
 setSingleArchiveId,
 singleDeleteId,
 setSingleDeleteId,
 bulkArchive,
 bulkDelete,
 }
}

function useOrderMutations(
 orders: OrderRow[],
 refresh: () => void,
 setSelectedIds: Dispatch<SetStateAction<Set<string>>>,
) {
 const dropFromSelection = useCallback(
 (id: string) => {
 setSelectedIds((prev) => {
 if (!prev.has(id)) return prev
 const next = new Set(prev)
 next.delete(id)
 return next
 })
 },
 [setSelectedIds],
 )

 const handleStatusChange = useCallback(
 async (id: string, newStatus: string) => {
 try {
 const order = orders.find((o) => o.id === id)
 const result = await updateOrderStatusAction(id, {
 status: newStatus,
 trackingNumber: order?.trackingNumber,
 cargoCompany: order?.cargoCompany,
 })
 if (!result.ok) throw new Error()
 toast.success(copy.statusUpdated)
 refresh()
 } catch {
 toast.error(copy.statusFailed)
 }
 },
 [orders, refresh],
 )

 const runSingle = useCallback(
 async (id: string, kind: "archive" | "delete") => {
 try {
 const result = kind === "archive" ? await archiveOrderAction(id) : await deleteOrderAction(id)
 if (!result.ok) throw new Error()
 toast.success(kind === "archive" ? copy.archived : copy.removed)
 dropFromSelection(id)
 refresh()
 } catch {
 toast.error(kind === "archive" ? copy.archiveFailed : copy.deleteFailed)
 }
 },
 [dropFromSelection, refresh],
 )

 const handleArchive = useCallback((id: string) => runSingle(id, "archive"), [runSingle])
 const handleDelete = useCallback((id: string) => runSingle(id, "delete"), [runSingle])

 return { handleStatusChange, handleArchive, handleDelete }
}
