"use client"

import { useCallback, useState, type ReactNode } from "react"
import { AdminListCard } from "@/components/admin/shared/admin-list-card"
import { AdminListToolbar } from "@/components/admin/shared/admin-list-toolbar"
import { AdminPagination } from "@/components/admin/shared/admin-pagination"
import { Table, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { useListNavigation } from "@/features/list-kit"
import { ListTableBody } from "@/features/list-kit/list-table-body"
import type { AdminFilterChip } from "@/components/admin/shared/admin-active-filter-chips"
import type { AdminNavIcon } from "@/components/admin/shared/admin-nav-item"

export type SimpleListColumn = { label: string; className?: string }

type Props<TFilters extends { q: string; page: number }, TRow extends { id: string }> = {
  initialFilters: TFilters
  initialRows: TRow[]
  initialTotal: number
  pageSize: number
  toHref: (filters: TFilters) => string
  searchPlaceholder: string
  columns: SimpleListColumn[]
  emptyIcon: AdminNavIcon
  emptyTitle: string
  emptyDescription: string
 actions?: ReactNode
 renderActions?: (ctx: { filters: TFilters; navigate: (next: TFilters) => void; disabled: boolean }) => ReactNode
 filterChips?: (filters: TFilters) => AdminFilterChip[]
 onClearFilters?: (filters: TFilters) => TFilters
 summary?: ReactNode
 /** Off for a list that changes only when the page itself acts. */
 refresh?: boolean
 renderRow: (row: TRow) => ReactNode
}

/**
 * The list every catalog and operations page shares: URL filters, SQL page,
 * toolbar, table, empty state, pagination. A module supplies columns and rows.
 */
export function SimpleList<TFilters extends { q: string; page: number }, TRow extends { id: string }>(
  props: Props<TFilters, TRow>,
) {
  const nav = useListNavigation<TFilters, TRow>({
    initialFilters: props.initialFilters,
    initialData: { rows: props.initialRows, total: props.initialTotal },
    toHref: props.toHref,
    pageSize: props.pageSize,
  })

  const [search, setSearch] = useState(props.initialFilters.q)

  const onSearchChange = useCallback(
    (q: string) => {
      setSearch(q)
      nav.navigateFilters({ ...nav.filtersRef.current, q, page: 1 })
    },
    [nav],
  )

  return (
    <div className="flex flex-col gap-5">
      {props.summary}
      <AdminListToolbar
        searchValue={search}
        onSearchChange={onSearchChange}
        searchPlaceholder={props.searchPlaceholder}
 onRefresh={props.refresh === false ? undefined : nav.refresh}
 refreshing={nav.refreshing}
 lastUpdated={nav.lastUpdated}
        actions={
          props.renderActions?.({
            filters: nav.filters,
            navigate: nav.navigateFilters,
            disabled: nav.isPending && !nav.refreshing,
          }) ?? props.actions
        }
        filterChips={props.filterChips?.(nav.filters)}
        onFilterChipRemove={
          props.onClearFilters
            ? () => nav.navigateFilters(props.onClearFilters!(nav.filtersRef.current))
            : undefined
        }
        onFilterClearAll={
          props.onClearFilters
            ? () => nav.navigateFilters(props.onClearFilters!(nav.filtersRef.current))
            : undefined
        }
      />
      <AdminListCard
       
        footer={
          nav.total > props.pageSize ? (
            <AdminPagination
              page={nav.filters.page}
              totalPages={nav.totalPages}
              totalCount={nav.total}
              pageSize={props.pageSize}
              disabled={nav.isPending}
              onPageChange={(page) => nav.navigateFilters({ ...nav.filtersRef.current, page })}
            />
          ) : null
        }
      >
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              {props.columns.map((column) => (
                <TableHead key={column.label} className={column.className}>
                  {column.label}
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <ListTableBody
            loading={nav.loading}
            empty={nav.rows.length === 0}
            colSpan={props.columns.length}
            emptyIcon={props.emptyIcon}
            emptyTitle={props.emptyTitle}
            emptyDescription={props.emptyDescription}
          >
            {nav.rows.map((row) => props.renderRow(row))}
          </ListTableBody>
        </Table>
      </AdminListCard>
    </div>
  )
}
