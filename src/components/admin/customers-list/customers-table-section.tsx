"use client"

import { AdminSelectBox } from "@/components/admin/shared/admin-select-box"
import { AdminTableEmptyRow } from "@/components/admin/shared/admin-empty-state"
import { adminListRowHover, adminListRowPad, isInteractiveTableTarget } from "@/components/admin/shared/admin-list-utils"
import { ListSelectSlot, ListTableSelectShell } from "@/features/list-kit"
import { formatCurrency, formatDateTime } from "@/components/admin/shared/order-list-helpers"
import { AdminTableSkeleton } from "@/components/admin/shared/admin-surface"
import { formatCustomerRegisteredAt } from "@/lib/admin/format/format-relative-time"
import { adminSurface } from "@/lib/admin/ui/surface-classes"
import { cn } from "@/lib/utils"
import { Table, TableBody, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Phone, UserRound } from "lucide-react"
import { adminRoutes } from "@/config/admin-routes"
import { useAdminRouter } from "@/lib/admin/use-admin-router"
import { CustomerRowActionsMenu } from "./customer-row-actions-menu"
import { customerCopy as copy } from "@/features/customers/copy"
import {
 CustomerAuthBadge,
 customerAuthKind,
 customerDisplayName,
 type CustomerRow,
} from "./customer-list-helpers"

const CUSTOMER_TABLE_COL_SPAN = 6

const CUSTOMER_TABLE_COL_WIDTHS = ["28%", "28%", "11%", "11%", "12%", "10%"] as const

type Props = {
  customers: CustomerRow[]
  loading: boolean
  hasActiveFilter: boolean
 selectMode: boolean
 selectedIds: Set<string>
 allSelected: boolean
 onToggleSelect: (id: string) => void
  onSelectAll: () => void
 onClearSelection: () => void
 onSingleArchive: (id: string) => void
  onSingleDelete: (id: string) => void
  onResetFilters: () => void
}

export function CustomersTableSection({
  customers,
  loading,
  hasActiveFilter,
 selectMode,
 selectedIds,
 allSelected,
 onToggleSelect,
 onSelectAll,
 onClearSelection,
 onSingleArchive,
  onSingleDelete,
  onResetFilters,
}: Props) {
 const router = useAdminRouter()
 return (
    <ListTableSelectShell active={selectMode}>
    <Table>
      <colgroup>
        {CUSTOMER_TABLE_COL_WIDTHS.map((width, index) => (
          <col
            key={index}
            className={index === CUSTOMER_TABLE_COL_WIDTHS.length - 1 ? "admin-list-actions-col" : undefined}
            style={{ width }}
          />
        ))}
      </colgroup>
      <TableHeader>
        <TableRow className="bg-(--table-header-bg) hover:bg-(--table-header-bg)">
 <TableHead className={cn(adminSurface.tableHeadList, "whitespace-nowrap")}>
 <div className="flex min-w-0 items-center">
              <ListSelectSlot active={selectMode}>
                <button
                  type="button"
                  onClick={allSelected ? onClearSelection : onSelectAll}
                  className="flex size-6 shrink-0 items-center justify-center"
                  aria-label={allSelected ? "Deselect all on page" : "Select all on page"}
                >
                  <AdminSelectBox checked={allSelected} />
                </button>
              </ListSelectSlot>
              <span>{copy.columns.customer}</span>
            </div>
          </TableHead>
 <TableHead className={cn(adminSurface.tableHeadList, adminSurface.tableColHideMd)}>{copy.columns.contact}</TableHead>
 <TableHead className={adminSurface.tableHeadList}>{copy.columns.order}</TableHead>
 <TableHead className={cn(adminSurface.tableHeadList, "whitespace-nowrap")}>{copy.columns.spend}</TableHead>
 <TableHead className={cn(adminSurface.tableHeadList, adminSurface.tableColHideLg)}>{copy.columns.registered}</TableHead>
          <TableHead className={cn(adminSurface.tableHeadList, adminSurface.tableColActions)}>
            <span className="sr-only">{copy.columns.actions}</span>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {loading ? (
          <AdminTableSkeleton cols={CUSTOMER_TABLE_COL_SPAN} rows={6} />
        ) : customers.length === 0 ? (
          <AdminTableEmptyRow
            colSpan={CUSTOMER_TABLE_COL_SPAN}
            icon={UserRound}
 title={copy.notFound}
 description={hasActiveFilter ? copy.noMatch : copy.noCustomers}
            onClearFilters={hasActiveFilter ? onResetFilters : undefined}
          />
        ) : (
 customers.map((customer) => {
 const rowPad = adminListRowPad.collapsed
 const name = customerDisplayName(customer)
 const authKind = customerAuthKind(customer)

 return (
 <tr
 key={customer.id}
 data-slot="table-row"
 onClick={(e) => {
 if (isInteractiveTableTarget(e.target)) return
 if (selectMode) {
 onToggleSelect(customer.id)
 return
 }
 router.push(adminRoutes.customerDetail(customer.id))
 }}
 className={cn("cursor-pointer border-b transition-colors", adminListRowHover)}
 >
                <td className={cn(rowPad, "min-w-0 align-middle")} style={{ color: "var(--fg-base)" }}>
                  <div className="flex min-w-0 items-center">
                    <ListSelectSlot active={selectMode}>
                      <button
                        type="button"
                        data-skip-row-expand
                        onClick={(e) => {
                          e.stopPropagation()
                          onToggleSelect(customer.id)
                        }}
                        className="flex size-6 shrink-0 items-center justify-center"
                        aria-label={selectedIds.has(customer.id) ? "Remove from selection" : "Select"}
                      >
                        <AdminSelectBox checked={selectedIds.has(customer.id)} />
                      </button>
                    </ListSelectSlot>
                    <div className="min-w-0 flex-1">
 <div className="flex min-w-0 items-center gap-1.5">
 <span className="truncate text-sm font-medium text-foreground">{name}</span>
 {authKind !== "registered" ? <CustomerAuthBadge customer={customer} /> : null}
 </div>
                      <p className="truncate text-[11px] text-muted-foreground">{customer.email}</p>
                    </div>
                  </div>
                </td>
                <td className={cn(rowPad, "hidden min-w-0 md:table-cell align-middle")}>
                  <div className="min-w-0 leading-tight">
                    {customer.phone ? (
                      <span className="inline-flex max-w-full items-center gap-1 text-sm text-foreground">
                        <Phone className="h-3 w-3 shrink-0 text-muted-foreground" />
                        <span className="truncate">{customer.phone}</span>
                      </span>
                    ) : (
                      <span className="text-[11px] text-muted-foreground">{copy.noPhone}</span>
                    )}
                  </div>
                </td>
                <td
                  className={cn(rowPad, "align-middle text-sm tabular-nums whitespace-nowrap")}
                  style={{ color: "var(--fg-base)" }}
                >
                  {customer.ordersCount}
                </td>
                <td
                  className={cn(rowPad, "align-middle text-sm font-semibold tabular-nums whitespace-nowrap")}
                  style={{ color: "var(--fg-base)" }}
                >
                  {formatCurrency(customer.totalSpent, customer.currencyCode ?? undefined)}
                </td>
                <td
                  className={cn(rowPad, "hidden align-middle text-xs lg:table-cell")}
                  style={{ color: "var(--fg-subtle)" }}
                >
                  <span title={formatDateTime(customer.createdAt)}>
                    {formatCustomerRegisteredAt(customer.createdAt)}
                  </span>
                </td>
                <td className={cn(rowPad, adminSurface.tableColActions, "align-middle")} data-skip-row-expand>
                  <CustomerRowActionsMenu
                    selectMode={selectMode}
                    onArchive={() => onSingleArchive(customer.id)}
                    onDelete={() => onSingleDelete(customer.id)}
                  />
 </td>
 </tr>
 )
 })
        )}
      </TableBody>
    </Table>
    </ListTableSelectShell>
  )
}
