"use client"

import { Package } from "@/lib/admin/icons"
import { AdminIcon } from "@/components/admin/shared/admin-icon"
import { adminListRowHover, adminListRowPad, isInteractiveRowTarget } from "@/components/admin/shared/admin-list-utils"
import { AdminSelectBox } from "@/components/admin/shared/admin-select-box"
import { adminSurface } from "@/lib/admin/ui/surface-classes"
import { useAdminRouter } from "@/lib/admin/use-admin-router"
import { formatPrice } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { Table, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ListSelectSlot, ListTableSelectShell } from "@/features/list-kit"
import { ListTableBody } from "@/features/list-kit/list-table-body"
import { cn } from "@/lib/utils"
import { catalogCopy } from "@/features/catalog/copy"
import { catalogBases } from "@/features/catalog/filters"
import type { ProductRow } from "@/components/admin/catalog/products/list/types"
import { ProductRowMenu } from "@/components/admin/catalog/products/list/row-menu"
import { ProductStatusMenu } from "@/components/admin/catalog/products/list/status-menu"

const copy = catalogCopy.products

export function ProductsTable({
 rows,
 loading,
 archived,
 selectMode,
 selectedIds,
 onToggleSelect,
 onPublish,
 onUnpublish,
 onArchive,
 onDelete,
 onClearFilters,
}: {
 rows: ProductRow[]
 loading: boolean
 archived: boolean
 selectMode: boolean
 selectedIds: Set<string>
 onToggleSelect: (id: string) => void
 onPublish: (id: string) => void
 onUnpublish: (id: string) => void
 onArchive: (id: string) => void
 onDelete: (id: string) => void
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
 <TableHead className={cn(adminSurface.tableHeadList, "w-[28%]")}>
 <div className="flex min-w-0 items-center">
 <ListSelectSlot active={selectMode} />
 {columns[0]}
 </div>
 </TableHead>
 <TableHead className={cn(adminSurface.tableHeadList, adminSurface.tableColHideMd)}>{columns[1]}</TableHead>
 <TableHead className={cn(adminSurface.tableHeadList, "max-xl:hidden")}>{columns[2]}</TableHead>
 <TableHead className={cn(adminSurface.tableHeadList, "w-[10%] text-right")}>{columns[3]}</TableHead>
 <TableHead className={cn(adminSurface.tableHeadList, "w-[14%] text-right")}>{columns[4]}</TableHead>
 <TableHead className={cn(adminSurface.tableHeadList, "w-40")}>{columns[5]}</TableHead>
 <TableHead className={cn(adminSurface.tableHeadList, adminSurface.tableColActions, "w-14!")}>
 <span className="sr-only">{copy.rowActions}</span>
 </TableHead>
 </TableRow>
 </TableHeader>
 <ListTableBody
 loading={loading}
 empty={rows.length === 0}
 colSpan={7}
 emptyIcon={Package}
 emptyTitle={copy.emptyTitle}
 emptyDescription={copy.emptyDescription}
 onClearFilters={onClearFilters}
 >
 {rows.map((row) => {
 const href = `${catalogBases.products}/${row.id}/edit`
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
 <ProductThumb url={row.thumbnailUrl} />
 <span className="min-w-0 flex-1 truncate text-body-medium tracking-tight" title={row.title}>
 {row.title}
 </span>
 </div>
 </td>
 <td className={cn(pad, adminSurface.tableColHideMd, "align-middle")}>
 <span className="block truncate font-mono text-xs text-muted-foreground">{row.sku ?? "—"}</span>
 </td>
 <td className={cn(pad, "max-xl:hidden", "align-middle")}>
 {row.categoryName ? (
 <Badge variant="outline" className="admin-status-badge admin-category-badge">
 {row.categoryName}
 </Badge>
 ) : (
 "—"
 )}
 </td>
 <td className={cn(pad, "text-right align-middle tabular-nums")}>{row.stockQuantity}</td>
 <td className={cn(pad, "text-right align-middle whitespace-nowrap text-body-medium tabular-nums")}>{formatPrice(row.priceAmountMinor)}</td>
 <td className={cn(pad, "align-middle")} data-skip-row-expand>
 <ProductStatusMenu
 status={row.status}
 archived={archived}
 onPublish={() => onPublish(row.id)}
 onUnpublish={() => onUnpublish(row.id)}
 />
 </td>
 <td className={cn(pad, adminSurface.tableColActions, "w-14! align-middle")} data-skip-row-expand>
 <div className="flex w-full justify-end">
 <ProductRowMenu
 archived={archived}
 storefrontUrl={row.status === "published" && !archived ? row.storefrontUrl : null}
 onEdit={() => router.push(href)}
 onArchive={() => onArchive(row.id)}
 onDelete={() => onDelete(row.id)}
 />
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

function ProductThumb({ url }: { url: string | null }) {
 if (!url) {
 return (
 <span className="me-3 flex h-11 w-[33px] shrink-0 items-center justify-center rounded-[4px] border border-border bg-muted">
 <AdminIcon icon={Package} size="md" className="text-muted-foreground" />
 </span>
 )
 }
 return (
 // eslint-disable-next-line @next/next/no-img-element
 <img src={url} alt="" className="me-3 h-11 w-[33px] shrink-0 rounded-[4px] border border-border bg-muted object-contain" />
 )
}
