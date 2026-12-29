"use client"

import { useState } from "react"
import { toast } from "sonner"
import { AdminListCard } from "@/components/admin/shared/admin-list-card"
import { AdminListToolbar } from "@/components/admin/shared/admin-list-toolbar"
import { AdminPagination } from "@/components/admin/shared/admin-pagination"
import { AdminTabs } from "@/components/admin/shared/admin-surface"
import { ListBulkBarCollapse, ListToolbarSelectTab, useListNavigation, useListRowSelection } from "@/features/list-kit"
import { catalogCopy } from "@/features/catalog/copy"
import { catalogBases, catalogFiltersToHref, type CatalogFilters } from "@/features/catalog/filters"
import { CATALOG_PAGE_SIZE } from "@/features/catalog/page-size"
import type { AdminFilterChip } from "@/components/admin/shared/admin-active-filter-chips"
import { sendCartRemindersAction } from "@/features/catalog/carts/actions"
import { CartsBulkBar } from "@/components/admin/catalog/carts/list/bulk-bar"
import { CartFilterMenu } from "@/components/admin/catalog/carts/list/filter-menu"
import { CartStatCards } from "@/components/admin/catalog/carts/list/stat-cards"
import { CartsTable } from "@/components/admin/catalog/carts/list/table"
import type { CartListSummary } from "@/features/catalog/queries"
import type { CartRow } from "@/components/admin/catalog/lists"

const copy = catalogCopy.abandonedCarts

function filterChips(filters: CatalogFilters): AdminFilterChip[] {
 const chips: AdminFilterChip[] = []
 const labels = catalogCopy.status
 if (filters.status !== "all") chips.push({ key: "kind", label: labels[filters.status as keyof typeof labels] ?? filters.status })
 if (filters.scope === "awaiting" || filters.scope === "sent") {
 chips.push({ key: "reminder", label: labels[filters.scope] })
 }
 return chips
}

export function AbandonedCartsList({
 initialFilters,
 initialRows,
 initialTotal,
 initialSummary,
}: {
 initialFilters: CatalogFilters
 initialRows: CartRow[]
 initialTotal: number
 initialSummary?: CartListSummary
}) {
 const nav = useListNavigation<CatalogFilters, CartRow>({
 initialFilters,
 initialData: { rows: initialRows, total: initialTotal },
 toHref: (filters) => catalogFiltersToHref(catalogBases.abandonedCarts, filters),
 pageSize: CATALOG_PAGE_SIZE,
 })
 const selection = useListRowSelection(nav.rows)
 const [search, setSearch] = useState(initialFilters.q)
 const [sending, setSending] = useState(false)

 const filtered = nav.filters.status !== "all" || nav.filters.scope !== "active" || nav.filters.q.trim() !== ""

 function navigate(next: CatalogFilters) {
 nav.navigateFilters(next)
 }

 async function send(ids: string[]) {
 const withEmail = nav.rows.filter((row) => ids.includes(row.id) && row.customerEmail.trim() !== "")
 if (withEmail.length === 0) {
 toast.error(copy.reminderNone)
 return
 }
 setSending(true)
 const result = await sendCartRemindersAction(withEmail.map((row) => row.id))
 setSending(false)
 if (result.sent > 0) toast.success(copy.reminderSent(result.sent))
 if (result.skipped > 0) toast.error(copy.reminderSkipped(result.skipped))
 selection.clearSelection()
 nav.refresh()
 }

 const summary = initialSummary ?? { total: initialTotal, recoverable: 0, awaiting: 0, valueMinor: 0 }
 const busy = nav.isPending && !nav.refreshing

 return (
 <div className="flex flex-col gap-5">
 <CartStatCards summary={summary} filters={nav.filters} onNavigate={navigate} />
 <AdminListToolbar
 searchValue={search}
 onSearchChange={(q) => {
 setSearch(q)
 navigate({ ...nav.filtersRef.current, q, page: 1 })
 }}
 searchPlaceholder={copy.search}
 filterChips={filterChips(nav.filters)}
 onFilterChipRemove={(key) =>
 navigate({
 ...nav.filtersRef.current,
 ...(key === "kind" ? { status: "all" } : { scope: "active" }),
 page: 1,
 })
 }
 onFilterClearAll={() => navigate({ ...nav.filtersRef.current, status: "all", scope: "active", page: 1 })}
 onRefresh={nav.refresh}
 refreshing={nav.refreshing}
 lastUpdated={nav.lastUpdated}
 actions={
 <>
 <CartFilterMenu
 filters={nav.filters}
 disabled={busy}
 onApply={(next) =>
 navigate({
 ...nav.filtersRef.current,
 status: next.kind,
 scope: next.reminder === "all" ? "active" : next.reminder,
 page: 1,
 })
 }
 />
 <AdminTabs className="gap-2">
 <ListToolbarSelectTab
 selectMode={selection.selectMode}
 disabled={busy}
 onToggle={() => {
 if (selection.selectMode) selection.clearSelection()
 else selection.setSelectMode(true)
 }}
 ariaLabelSelect={copy.select}
 ariaLabelCancel={copy.cancelSelect}
 />
 </AdminTabs>
 </>
 }
 />
 <AdminListCard

 footer={
 nav.total > CATALOG_PAGE_SIZE ? (
 <AdminPagination
 page={nav.filters.page}
 totalPages={nav.totalPages}
 totalCount={nav.total}
 pageSize={CATALOG_PAGE_SIZE}
 disabled={nav.isPending}
 onPageChange={(page) => navigate({ ...nav.filtersRef.current, page })}
 />
 ) : null
 }
 >
 <ListBulkBarCollapse open={selection.selectMode}>
 <CartsBulkBar
 selectedCount={selection.selectedIds.size}
 allSelected={selection.allSelected}
 someSelected={selection.someSelected}
 sending={sending}
 onSelectAll={selection.selectAll}
 onClearSelection={selection.clearSelection}
 onSend={() => void send([...selection.selectedIds])}
 />
 </ListBulkBarCollapse>
 <CartsTable
 rows={nav.rows}
 loading={nav.loading}
 selectMode={selection.selectMode}
 selectedIds={selection.selectedIds}
 filtered={filtered}
 sending={sending}
 onToggleSelect={selection.toggleSelect}
 onSend={(row) => void send([row.id])}
 onClearFilters={
 filtered ? () => navigate({ ...nav.filtersRef.current, q: "", status: "all", scope: "active", page: 1 }) : undefined
 }
 />
 </AdminListCard>
 </div>
 )
}
