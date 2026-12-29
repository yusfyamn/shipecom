"use client"

import type { ReactNode } from "react"
import { AdminTableEmptyRow } from "@/components/admin/shared/admin-empty-state"
import { AdminTableSkeleton } from "@/components/admin/shared/admin-surface"
import { TableBody } from "@/components/ui/table"
import type { AdminNavIcon } from "@/components/admin/shared/admin-nav-item"

type Props = {
  loading: boolean
  empty: boolean
  colSpan: number
  emptyIcon: AdminNavIcon
  emptyTitle: string
  emptyDescription: string
  onClearFilters?: () => void
  children: ReactNode
}

/** Loading skeleton and empty row, shared by every desktop list. Rows stay with the module. */
export function ListTableBody({
  loading,
  empty,
  colSpan,
  emptyIcon,
  emptyTitle,
  emptyDescription,
  onClearFilters,
  children,
}: Props) {
  if (loading) {
    return (
      <TableBody>
        <AdminTableSkeleton cols={colSpan} rows={8} />
      </TableBody>
    )
  }

  if (empty) {
    return (
      <TableBody>
        <AdminTableEmptyRow
          colSpan={colSpan}
          icon={emptyIcon}
          title={emptyTitle}
          description={emptyDescription}
          onClearFilters={onClearFilters}
        />
      </TableBody>
    )
  }

  return <TableBody>{children}</TableBody>
}
