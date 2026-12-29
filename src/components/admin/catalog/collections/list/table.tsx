"use client"

import { LayoutGrid } from "@/lib/admin/icons"
import { adminListRowHover, adminListRowPad, isInteractiveRowTarget } from "@/components/admin/shared/admin-list-utils"
import { AdminSelectBox } from "@/components/admin/shared/admin-select-box"
import { adminSurface } from "@/lib/admin/ui/surface-classes"
import { useAdminRouter } from "@/lib/admin/use-admin-router"
import { Table, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ListSelectSlot, ListTableSelectShell } from "@/features/list-kit"
import { ListTableBody } from "@/features/list-kit/list-table-body"
import { cn } from "@/lib/utils"
import { catalogCopy } from "@/features/catalog/copy"
import { adminRoutes } from "@/config/admin-routes"
import { CollectionRowMenu } from "@/components/admin/catalog/collections/list/row-menu"
import { CollectionStatusMenu } from "@/components/admin/catalog/collections/list/status-menu"
import type { CollectionRow } from "@/components/admin/catalog/lists"

const copy = catalogCopy.collections

export function CollectionsTable({
 rows,
 loading,
 selectMode,
 selectedIds,
 filtered,
 onToggleSelect,
 onSetActive,
 onDelete,
 onClearFilters,
}: {
 rows: CollectionRow[]
 loading: boolean
 selectMode: boolean
 selectedIds: Set<string>
 filtered: boolean
 onToggleSelect: (id: string) => void
 onSetActive: (row: CollectionRow, next: boolean) => void
 onDelete: (row: CollectionRow) => void
 onClearFilters?: () => void
}) {
 const router = useAdminRouter()
 const columns = copy.columns
 const pad = adminListRowPad.collapsed

 return (
 <div className="hidden lg:block">
 <ListTableSelectShell active={selectMode}>
 <Table>
 <TableHeader>
 <TableRow className="bg-(--table-header-bg) hover:bg-(--table-header-bg)">
 <TableHead className={adminSurface.tableHeadList}>
 <div className="flex min-w-0 items-center">
 <ListSelectSlot active={selectMode} />
 {columns[0]}
 </div>
 </TableHead>
 <TableHead className={cn(adminSurface.tableHeadList, adminSurface.tableColHideMd)}>{columns[1]}</TableHead>
 <TableHead className={adminSurface.tableHeadList}>{columns[2]}</TableHead>
 <TableHead className={adminSurface.tableHeadList}>{columns[3]}</TableHead>
 <TableHead className={cn(adminSurface.tableHeadList, adminSurface.tableColActions)}>
 <span className="sr-only">{copy.rowActions}</span>
 </TableHead>
 </TableRow>
 </TableHeader>
 <ListTableBody
 loading={loading}
 empty={rows.length === 0}
 colSpan={5}
 emptyIcon={LayoutGrid}
 emptyTitle={filtered ? copy.noResultsTitle : copy.emptyTitle}
 emptyDescription={filtered ? copy.noResultsDescription : copy.emptyDescription}
 onClearFilters={onClearFilters}
 >
 {rows.map((row) => {
 const href = adminRoutes.collectionEdit(row.id)
 return (
 <tr
 key={row.id}
 data-slot="table-row"
 onClick={(event) => {
 if (isInteractiveRowTarget(event.target)) return
 if (selectMode) onToggleSelect(row.id)
 else router.push(href)
 }}
 className={cn("cursor-pointer border-b transition-colors", adminListRowHover)}
 >
 <td className={cn(pad, "min-w-0 align-middle")}>
 <div className="flex min-w-0 items-center">
 <ListSelectSlot active={selectMode} ariaHidden={!selectMode}>
 <button
 type="button"
 data-skip-row-expand
 onClick={(event) => {
 event.stopPropagation()
 onToggleSelect(row.id)
 }}
 className="flex size-6 shrink-0 items-center justify-center"
 aria-label={selectedIds.has(row.id) ? copy.deselectRow : copy.selectRow}
 >
 <AdminSelectBox checked={selectedIds.has(row.id)} />
 </button>
 </ListSelectSlot>
 <span className="min-w-0 flex-1 truncate text-body-medium" title={row.title}>
 {row.title}
 </span>
 </div>
 <span className={cn(adminSurface.tableMobileOnly, "font-mono")}>/{row.handle}</span>
 </td>
 <td className={cn(pad, adminSurface.tableColHideMd, "min-w-0 align-middle")}>
 <span className="block truncate font-mono text-caption-2-regular text-muted-foreground" title={row.handle}>
 {row.handle}
 </span>
 </td>
 <td className={cn(pad, "align-middle")} data-skip-row-expand>
 <CollectionStatusMenu isActive={row.isActive} onSetActive={(next) => onSetActive(row, next)} />
 </td>
 <td className={cn(pad, "align-middle tabular-nums text-body-regular")}>
 {row.productCount === 0 ? (
 <span className="text-muted-foreground">—</span>
 ) : (
 <span>{row.productCount.toLocaleString("en-US")}</span>
 )}
 </td>
 <td className={cn(pad, adminSurface.tableColActions, "align-middle")} data-skip-row-expand>
 <div className="flex w-full justify-end pe-2.5">
 {selectMode ? null : (
 <CollectionRowMenu
 storefrontUrl={row.isActive ? row.storefrontUrl : null}
 onEdit={() => router.push(href)}
 onDelete={() => onDelete(row)}
 />
 )}
 </div>
 </td>
 </tr>
 )
 })}
 </ListTableBody>
 </Table>
 </ListTableSelectShell>
 </div>
 )
}
