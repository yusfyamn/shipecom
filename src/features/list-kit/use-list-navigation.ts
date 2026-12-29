"use client"

import { useCallback, useEffect, useMemo, useRef, useState, useTransition } from "react"
import { useAdminRouter } from "@/lib/admin/use-admin-router"

export type ListPageData<TRow> = {
  rows: TRow[]
  total: number
}

type UseListNavigationOptions<TFilters, TRow> = {
  initialFilters: TFilters
  initialData: ListPageData<TRow>
  toHref: (filters: TFilters) => string
  pageSize: number
  /** Called once when the URL filter identity changes. Not on search, page, or chip clicks. */
  onFiltersIdentityChange?: () => void
}

/**
 * URL-driven list state shared by orders, customers, and payments.
 * Selection reset is the caller's job, and it runs only when filters change identity.
 */
export function useListNavigation<TFilters, TRow extends { id: string }>({
  initialFilters,
  initialData,
  toHref,
  pageSize,
  onFiltersIdentityChange,
}: UseListNavigationOptions<TFilters, TRow>) {
  const router = useAdminRouter()
  const [isPending, startTransition] = useTransition()
  const [rows, setRows] = useState<TRow[]>(initialData.rows)
  const [total, setTotal] = useState(initialData.total)
  const [refreshing, setRefreshing] = useState(false)
 const refreshingRef = useRef(false)
  const [lastUpdated, setLastUpdated] = useState(() => new Date())
  const [filters, setFilters] = useState<TFilters>(initialFilters)
 const filtersRef = useRef(filters)
 useEffect(() => {
 filtersRef.current = filters
 })

 const onIdentityChangeRef = useRef(onFiltersIdentityChange)
 useEffect(() => {
 onIdentityChangeRef.current = onFiltersIdentityChange
 })

  const filtersSyncKey = useMemo(() => JSON.stringify(initialFilters), [initialFilters])
  const dataSyncKey = useMemo(
    () => `${initialData.total}:${initialData.rows.map((row) => row.id).join(",")}`,
    [initialData],
  )

  // A new Date() inside the effect is a new value every run, which retriggers
  // the parent and the effect again. Stamp it only when the data identity changes.
  const [syncedAt, setSyncedAt] = useState(() => new Date())
  const syncedKey = `${filtersSyncKey}|${dataSyncKey}`
  const [seenKey, setSeenKey] = useState(syncedKey)
  if (seenKey !== syncedKey) {
    setSeenKey(syncedKey)
    setSyncedAt(new Date())
    setFilters(initialFilters)
    setRows(initialData.rows)
    setTotal(initialData.total)
    setRefreshing(false)
  }

 const [seenStamp, setSeenStamp] = useState(syncedAt)
 if (seenStamp !== syncedAt) {
 setSeenStamp(syncedAt)
 setLastUpdated(syncedAt)
 }

 useEffect(() => {
 onIdentityChangeRef.current?.()
 }, [filtersSyncKey])

  const navigateFilters = useCallback(
    (next: TFilters) => {
      startTransition(() => router.push(toHref(next)))
    },
    [router, toHref],
  )

 const refresh = useCallback(() => {
 // Flagged before the transition, so the pending frame never arrives alone.
 // That lone frame is what disables the toolbar buttons and makes them flicker.
 refreshingRef.current = true
 setRefreshing(true)
 startTransition(() => router.push(toHref(filtersRef.current)))
 }, [router, toHref])

 // The spin stops when the request settles, whether or not the data changed.
 // The ref guards the frame before the flag's own render commits.
 useEffect(() => {
 if (!isPending && refreshingRef.current) {
 refreshingRef.current = false
 setRefreshing(false)
 }
 }, [isPending])

 const loading = isPending && rows.length === 0
  const totalPages = Math.ceil(total / pageSize)

  return {
    rows,
    setRows,
    total,
    filters,
    setFilters,
    filtersRef,
    loading,
    isPending,
    refreshing,
    lastUpdated,
    totalPages,
    navigateFilters,
    refresh,
  }
}
