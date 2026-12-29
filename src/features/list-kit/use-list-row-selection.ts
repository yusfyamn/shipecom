"use client"

import { useCallback, useState } from "react"

/**
 * Select mode + row ids for admin list pages (orders, customers, etc.).
 * `clearSelection` exits select mode; `resetSelection` only drops ids (filter change).
 */
export function useListRowSelection<T extends { id: string }>(rows: T[]) {
  const [selectedIds, setSelectedIds] = useState<Set<string>>(() => new Set())
  const [selectMode, setSelectMode] = useState(false)

  const toggleSelect = useCallback((id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })
  }, [])

  const selectAll = useCallback(() => {
    setSelectedIds(new Set(rows.map((row) => row.id)))
  }, [rows])

  const clearSelection = useCallback(() => {
    setSelectedIds(new Set())
    setSelectMode(false)
  }, [])

  const resetSelection = useCallback(() => {
    setSelectedIds(new Set())
  }, [])

  const allSelected = rows.length > 0 && rows.every((row) => selectedIds.has(row.id))
  const someSelected = selectedIds.size > 0
  const selectedRows = rows.filter((row) => selectedIds.has(row.id))

  return {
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
    selectedRows,
  }
}
