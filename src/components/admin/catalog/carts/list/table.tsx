"use client"

import { Fragment, useState } from "react"
import { Package, ShoppingCart } from "@/lib/admin/icons"
import { AdminIcon } from "@/components/admin/shared/admin-icon"
import { adminListRowHover, adminListRowPad, isInteractiveRowTarget } from "@/components/admin/shared/admin-list-utils"
import { AdminSelectBox } from "@/components/admin/shared/admin-select-box"
import { adminSurface } from "@/lib/admin/ui/surface-classes"
import { formatAdminDate } from "@/lib/admin/format/locale"
import { formatPrice } from "@/lib/utils"
import { Table, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ListSelectSlot, ListTableSelectShell } from "@/features/list-kit"
import { ListTableBody } from "@/features/list-kit/list-table-body"
import { cn } from "@/lib/utils"
import { catalogCopy } from "@/features/catalog/copy"
import { StatusBadge } from "@/components/admin/catalog/status-badge"
import { CartRowMenu } from "@/components/admin/catalog/carts/list/row-menu"
import type { CartRow } from "@/components/admin/catalog/lists"

const copy = catalogCopy.abandonedCarts

export function CartsTable({
 rows,
 loading,
 selectMode,
 selectedIds,
 filtered,
 sending,
 onToggleSelect,
 onSend,
 onClearFilters,
}: {
 rows: CartRow[]
 loading: boolean
 selectMode: boolean
 selectedIds: Set<string>
 filtered: boolean
 sending: boolean
 onToggleSelect: (id: string) => void
 onSend: (row: CartRow) => void
 onClearFilters?: () => void
}) {
 const columns = copy.columns
 const pad = adminListRowPad.collapsed
 const [openId, setOpenId] = useState<string | null>(null)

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
 <TableHead className={adminSurface.tableHeadList}>{columns[1]}</TableHead>
 <TableHead className={cn(adminSurface.tableHeadList, adminSurface.tableColHideMd)}>{columns[2]}</TableHead>
 <TableHead className={adminSurface.tableHeadList}>{columns[3]}</TableHead>
 <TableHead className={adminSurface.tableHeadList}>{columns[4]}</TableHead>
 <TableHead className={cn(adminSurface.tableHeadList, adminSurface.tableColHideLg)}>{columns[5]}</TableHead>
 <TableHead className={cn(adminSurface.tableHeadList, adminSurface.tableColActions)}>
 <span className="sr-only">{copy.rowActions}</span>
 </TableHead>
 </TableRow>
 </TableHeader>
 <ListTableBody
 loading={loading}
 empty={rows.length === 0}
 colSpan={7}
 emptyIcon={ShoppingCart}
 emptyTitle={filtered ? copy.noResultsTitle : copy.emptyTitle}
 emptyDescription={filtered ? copy.noResultsDescription : copy.emptyDescription}
 onClearFilters={onClearFilters}
 >
 {rows.map((row) => {
 const name = row.customerName?.trim() || (row.kind === "anonymous" ? copy.anonymous : "—")
 const hasEmail = row.customerEmail.trim() !== ""
 const open = openId === row.id
 return (
 <Fragment key={row.id}>
 <tr
 data-slot="table-row"
 data-expanded={open || undefined}
 aria-expanded={open}
 onClick={(event) => {
 if (isInteractiveRowTarget(event.target)) return
 if (selectMode) onToggleSelect(row.id)
 else setOpenId(open ? null : row.id)
 }}
 className={cn("border-b transition-colors", "cursor-pointer", adminListRowHover)}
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
 <div className="min-w-0 flex-1">
 <span className="block truncate text-body-medium" title={name}>
 {name}
 </span>
 <span className="block truncate text-[11px] text-muted-foreground">
 {hasEmail ? row.customerEmail : copy.noEmail}
 </span>
 </div>
 </div>
 </td>
 <td className={cn(pad, "align-middle")}>
 <StatusBadge status={row.kind} />
 </td>
 <td className={cn(pad, adminSurface.tableColHideMd, "align-middle tabular-nums text-body-regular")}>
 {row.itemsCount}
 </td>
 <td className={cn(pad, "align-middle tabular-nums text-body-regular")}>{formatPrice(row.totalAmountMinor)}</td>
 <td className={cn(pad, "align-middle")}>
 <StatusBadge status={row.reminderStatus} />
 </td>
 <td className={cn(pad, adminSurface.tableColHideLg, "align-middle text-caption-2-regular text-muted-foreground")}>
 {formatAdminDate(row.updatedAt)}
 </td>
 <td className={cn(pad, adminSurface.tableColActions, "align-middle")} data-skip-row-expand>
 <div className="flex w-full justify-end pe-2.5">
 {selectMode ? null : (
 <CartRowMenu
 sent={row.reminderStatus === "sent"}
 disabled={!hasEmail || sending}
 onSend={() => onSend(row)}
 />
 )}
 </div>
 </td>
 </tr>
 {open ? <CartItemsRow items={row.items} /> : null}
 </Fragment>
 )
 })}
 </ListTableBody>
 </Table>
 </ListTableSelectShell>
 </div>
 )
}

/** The lines of one cart, shown under its row. The title is the one saved with the cart. */
function CartItemsRow({ items }: { items: CartRow["items"] }) {
 return (
 <tr data-slot="table-row" className="border-b border-(--table-row-divider) hover:bg-transparent">
 <td colSpan={7} className="bg-(--admin-shell-bg) p-0">
 {items.length === 0 ? (
 <p className="px-5 py-3 text-body-2-regular text-muted-foreground">{copy.itemsUnknown}</p>
 ) : (
 <ul>
 {items.map((item) => {
 const line = (
 <>
 <ItemThumb url={item.imageUrl} />
 <span className="min-w-0 flex-1 truncate text-body-regular" title={item.title}>
 {item.title || copy.itemRemoved}
 </span>
 <span className="shrink-0 tabular-nums text-body-2-regular text-muted-foreground">×{item.quantity}</span>
 <span className="w-20 shrink-0 text-right tabular-nums text-body-regular">
 {formatPrice(item.unitAmountMinor * item.quantity)}
 </span>
 </>
 )
 return (
 <li key={item.variantId} className="border-b border-(--table-row-divider) last:border-b-0">
 <div className={cn("flex items-center gap-3 px-5 py-2", !item.productId && "text-muted-foreground")}>{line}</div>
 </li>
 )
 })}
 </ul>
 )}
 </td>
 </tr>
 )
}

function ItemThumb({ url }: { url: string | null }) {
 if (!url) {
 return (
 <span className="flex h-8 aspect-[3/4] w-auto shrink-0 items-center justify-center rounded-sm border border-border bg-muted">
 <AdminIcon icon={Package} size="sm" className="text-muted-foreground" />
 </span>
 )
 }
 return (
 // eslint-disable-next-line @next/next/no-img-element
 <img src={url} alt="" className="h-8 aspect-[3/4] w-auto shrink-0 rounded-sm border border-border object-cover" />
 )
}
