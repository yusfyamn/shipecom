"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Plus } from "@/lib/admin/icons"
import { AdminListCard } from "@/components/admin/shared/admin-list-card"
import { AdminListToolbar } from "@/components/admin/shared/admin-list-toolbar"
import { AdminPagination } from "@/components/admin/shared/admin-pagination"
import { AdminConfirmDialog } from "@/components/admin/shared/admin-confirm-dialog"
import { AdminToolbarPrimaryIconTab } from "@/components/admin/shared/admin-toolbar-icon-tab"
import { AdminTabs } from "@/components/admin/shared/admin-surface"
import { ListBulkBarCollapse, ListToolbarSelectTab, useListNavigation, useListRowSelection } from "@/features/list-kit"
import { catalogCopy } from "@/features/catalog/copy"
import { adminRoutes } from "@/config/admin-routes"
import { catalogBases, catalogFiltersToHref, type CatalogFilters } from "@/features/catalog/filters"
import { CATALOG_PAGE_SIZE } from "@/features/catalog/page-size"
import type { AdminFilterChip } from "@/components/admin/shared/admin-active-filter-chips"
import {
 bulkCollectionActiveAction,
 bulkDeleteCollectionsAction,
 deleteCollectionAction,
 setCollectionActiveAction,
} from "@/features/catalog/collections/actions"
import { ActiveBulkBar } from "@/components/admin/catalog/active-bulk-bar"
import { CollectionFilterMenu } from "@/components/admin/catalog/collections/list/filter-menu"
import { CollectionsTable } from "@/components/admin/catalog/collections/list/table"
import type { CollectionRow } from "@/components/admin/catalog/lists"

const copy = catalogCopy.collections

function filterChips(filters: CatalogFilters): AdminFilterChip[] {
 if (filters.status === "active") return [{ key: "status", label: copy.statusActive }]
 if (filters.status === "inactive") return [{ key: "status", label: copy.statusPassive }]
 return []
}

export function CollectionsList({
 initialFilters,
 initialRows,
 initialTotal,
}: {
 initialFilters: CatalogFilters
 initialRows: CollectionRow[]
 initialTotal: number
}) {
 const router = useRouter()
 const nav = useListNavigation<CatalogFilters, CollectionRow>({
 initialFilters,
 initialData: { rows: initialRows, total: initialTotal },
 toHref: (filters) => catalogFiltersToHref(catalogBases.collections, filters),
 pageSize: CATALOG_PAGE_SIZE,
 })
 const selection = useListRowSelection(nav.rows)
 const [search, setSearch] = useState(initialFilters.q)
 const [deleteTarget, setDeleteTarget] = useState<CollectionRow | null>(null)
 const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false)
 const [saving, setSaving] = useState(false)

 const filtered = nav.filters.status !== "all" || nav.filters.q.trim() !== ""

 function navigate(next: CatalogFilters) {
 nav.navigateFilters(next)
 }

 async function setActive(row: CollectionRow, next: boolean) {
 if (row.isActive === next) return
 const result = await setCollectionActiveAction(row.id, next)
 if (!result.ok) {
 toast.error(copy.updateFailed)
 return
 }
 toast.success(next ? copy.activatedToast(row.title) : copy.deactivatedToast(row.title))
 nav.refresh()
 }

 async function bulkSetActive(next: boolean) {
 setSaving(true)
 const result = await bulkCollectionActiveAction([...selection.selectedIds], next)
 setSaving(false)
 toast.success(copy.bulkApplied(result.count, next))
 selection.clearSelection()
 nav.refresh()
 }

 async function confirmDelete() {
 if (!deleteTarget) return
 setSaving(true)
 const result = await deleteCollectionAction(deleteTarget.id)
 setSaving(false)
 setDeleteTarget(null)
 if (!result.ok) {
 toast.error(result.error)
 return
 }
 toast.success(copy.deleted)
 nav.refresh()
 }

 async function confirmBulkDelete() {
 setSaving(true)
 const result = await bulkDeleteCollectionsAction([...selection.selectedIds])
 setSaving(false)
 setBulkDeleteOpen(false)
 toast.success(copy.deletedCount(result.deleted))
 selection.clearSelection()
 nav.refresh()
 }

 const busy = nav.isPending && !nav.refreshing

 return (
 <div className="flex flex-col gap-5">
 <AdminListToolbar
 searchValue={search}
 onSearchChange={(q) => {
 setSearch(q)
 navigate({ ...nav.filtersRef.current, q, page: 1 })
 }}
 searchPlaceholder={copy.search}
 filterChips={filterChips(nav.filters)}
 onFilterChipRemove={() => navigate({ ...nav.filtersRef.current, status: "all", page: 1 })}
 onFilterClearAll={() => navigate({ ...nav.filtersRef.current, status: "all", page: 1 })}
 actions={
 <>
 <CollectionFilterMenu
 filters={nav.filters}
 disabled={busy}
 onApply={(status) => navigate({ ...nav.filtersRef.current, status, page: 1 })}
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
 <AdminToolbarPrimaryIconTab
 icon={Plus}
 label={copy.create}
 disabled={busy}
 onClick={() => router.push(adminRoutes.collectionsCreate)}
 />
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
 <ActiveBulkBar
 copy={copy}
 selectedCount={selection.selectedIds.size}
 allSelected={selection.allSelected}
 someSelected={selection.someSelected}
 saving={saving}
 onSelectAll={selection.selectAll}
 onClearSelection={selection.clearSelection}
 onSetActive={(next) => void bulkSetActive(next)}
 onDelete={() => setBulkDeleteOpen(true)}
 />
 </ListBulkBarCollapse>
 <CollectionsTable
 rows={nav.rows}
 loading={nav.loading}
 selectMode={selection.selectMode}
 selectedIds={selection.selectedIds}
 filtered={filtered}
 onToggleSelect={selection.toggleSelect}
 onSetActive={(row, next) => void setActive(row, next)}
 onDelete={setDeleteTarget}
 onClearFilters={filtered ? () => navigate({ ...nav.filtersRef.current, q: "", status: "all", page: 1 }) : undefined}
 />
 </AdminListCard>

 <AdminConfirmDialog
 open={deleteTarget !== null}
 title={copy.deleteTitle}
 description={deleteTarget ? copy.deleteDescription(deleteTarget.title) : undefined}
 confirmLabel={copy.delete}
 cancelLabel={copy.cancel}
 variant="danger"
 loading={saving}
 onConfirm={() => void confirmDelete()}
 onCancel={() => setDeleteTarget(null)}
 />
 <AdminConfirmDialog
 open={bulkDeleteOpen}
 title={copy.bulkDeleteTitle}
 description={copy.bulkDeleteDescription(selection.selectedIds.size)}
 confirmLabel={copy.delete}
 cancelLabel={copy.cancel}
 variant="danger"
 loading={saving}
 onConfirm={() => void confirmBulkDelete()}
 onCancel={() => setBulkDeleteOpen(false)}
 />
 </div>
 )
}
