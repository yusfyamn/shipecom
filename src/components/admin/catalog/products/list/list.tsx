"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Download, Plus, Upload } from "@/lib/admin/icons"
import { AdminListCard } from "@/components/admin/shared/admin-list-card"
import { AdminListToolbar } from "@/components/admin/shared/admin-list-toolbar"
import { AdminPagination } from "@/components/admin/shared/admin-pagination"
import { AdminConfirmDialog } from "@/components/admin/shared/admin-confirm-dialog"
import { AdminToolbarPrimaryIconTab } from "@/components/admin/shared/admin-toolbar-icon-tab"
import { AdminTabs } from "@/components/admin/shared/admin-surface"
import { ListBulkBarCollapse, ListToolbarMoreMenu, ListToolbarSelectTab, useListNavigation, useListRowSelection } from "@/features/list-kit"
import { AdminIcon } from "@/components/admin/shared/admin-icon"
import { DropdownMenuItem, DropdownMenuSeparator } from "@/components/ui/dropdown-menu"
import { ProductFilterMenu } from "@/components/admin/catalog/products/list/filter-menu"
import { ProductsBulkBar } from "@/components/admin/catalog/products/list/bulk-bar"
import { BulkBarcodeSheet, BulkPriceSheet, BulkStockSheet } from "@/components/admin/catalog/products/list/bulk-sheets"
import { ProductExportDialog, ProductImportDialog } from "@/components/admin/catalog/products/list/transfer-dialogs"
import { archiveProductsAction, setProductStatusAction } from "@/features/catalog/products/product-actions"
import { bulkProductStatusAction, deleteProductsAction } from "@/features/catalog/products/product-transfer-actions"
import { catalogCopy } from "@/features/catalog/copy"
import { catalogBases, catalogFiltersToHref, type CatalogFilters } from "@/features/catalog/filters"
import { CATALOG_PAGE_SIZE } from "@/features/catalog/page-size"
import type { AdminFilterChip } from "@/components/admin/shared/admin-active-filter-chips"
import type { ProductCategoryOption, ProductListSummary } from "@/features/catalog/queries"
import { ProductStatCards } from "@/components/admin/catalog/products/list/stat-cards"
import { ProductsTable } from "@/components/admin/catalog/products/list/table"
import type { ProductRow } from "@/components/admin/catalog/products/list/types"

const copy = catalogCopy.products

function filterChips(filters: CatalogFilters, categories: ProductCategoryOption[]): AdminFilterChip[] {
 const chips: AdminFilterChip[] = []
 if (filters.scope === "all") chips.push({ key: "scope", label: copy.scopeAll })
 if (filters.scope === "archived") chips.push({ key: "scope", label: copy.scopeArchived })
 if (filters.status === "published") chips.push({ key: "status", label: copy.statusPublished })
 if (filters.status === "draft") chips.push({ key: "status", label: copy.statusDraft })
 if (filters.categories.length > 0) {
 const name = categories.find((option) => option.id === filters.categories[0])?.name
 const label = filters.categories.length === 1 && name ? name : copy.categoriesCount(filters.categories.length)
 chips.push({ key: "categories", label })
 }
 return chips
}

function chipReset(key: string): Partial<CatalogFilters> {
 if (key === "scope") return { scope: "active" }
 if (key === "status") return { status: "all" }
 return { categories: [] }
}

export function ProductsList({
 initialFilters,
 initialRows,
 initialTotal,
 initialSummary,
 initialCategories,
}: {
 initialFilters: CatalogFilters
 initialRows: ProductRow[]
 initialTotal: number
 initialSummary?: ProductListSummary
 initialCategories?: ProductCategoryOption[]
}) {
 const router = useRouter()
 const nav = useListNavigation<CatalogFilters, ProductRow>({
 initialFilters,
 initialData: { rows: initialRows, total: initialTotal },
 toHref: (filters) => catalogFiltersToHref(catalogBases.products, filters),
 pageSize: CATALOG_PAGE_SIZE,
 })
 const selection = useListRowSelection(nav.rows)
 const [search, setSearch] = useState(initialFilters.q)
 const [pendingIds, setPendingIds] = useState<string[] | null>(null)
 const [deleteIds, setDeleteIds] = useState<string[] | null>(null)
 const [archiving, setArchiving] = useState(false)
 const [exportOpen, setExportOpen] = useState(false)
 const [importOpen, setImportOpen] = useState(false)
 const [sheet, setSheet] = useState<"price" | "stock" | "barcode" | null>(null)
 const archived = nav.filters.scope === "archived"
 const summary = initialSummary ?? { total: initialTotal, published: 0, draft: 0, archived: 0 }

 function navigate(next: CatalogFilters) {
 if (next.scope !== nav.filters.scope) selection.clearSelection()
 nav.navigateFilters(next)
 }

 async function setStatus(id: string, status: "published" | "draft") {
 const result = await setProductStatusAction(id, status)
 if (!result.ok) {
 toast.error(copy.notFound)
 return
 }
 toast.success(status === "published" ? copy.publishedToast : copy.unpublishedToast)
 nav.refresh()
 }

 async function setStatuses(status: "published" | "draft") {
 const result = await bulkProductStatusAction([...selection.selectedIds], status)
 if (result.count === 0) {
 toast.error(copy.notFound)
 return
 }
 toast.success(copy.statusApplied(result.count))
 selection.clearSelection()
 nav.refresh()
 }

 async function confirmDelete() {
 if (!deleteIds) return
 setArchiving(true)
 const result = await deleteProductsAction(deleteIds)
 setArchiving(false)
 setDeleteIds(null)
 if (result.count === 0) {
 toast.error(copy.notFound)
 return
 }
 toast.success(copy.deletedToast)
 selection.clearSelection()
 nav.refresh()
 }

 async function confirmArchive() {
 if (!pendingIds) return
 setArchiving(true)
 const result = await archiveProductsAction(pendingIds)
 setArchiving(false)
 setPendingIds(null)
 if (result.count === 0) {
 toast.error(copy.notFound)
 return
 }
 toast.success(copy.archivedToast)
 selection.clearSelection()
 nav.refresh()
 }

 const busy = nav.isPending && !nav.refreshing

 return (
 <div className="flex flex-col gap-5">
 <ProductStatCards summary={summary} filters={nav.filters} onNavigate={navigate} />
 <AdminListToolbar
 searchValue={search}
 onSearchChange={(q) => {
 setSearch(q)
 navigate({ ...nav.filtersRef.current, q, page: 1 })
 }}
 searchPlaceholder={copy.search}
 filterChips={filterChips(nav.filters, initialCategories ?? [])}
 onFilterChipRemove={(key) => navigate({ ...nav.filtersRef.current, ...chipReset(key), page: 1 })}
 onFilterClearAll={() => navigate({ ...nav.filtersRef.current, status: "all", scope: "active", categories: [], page: 1 })}
 actions={
 <>
 <ProductFilterMenu
 filters={nav.filters}
 categories={initialCategories ?? []}
 disabled={busy}
 onApply={(next) => navigate({ ...nav.filtersRef.current, ...next, page: 1 })}
 />
 {archived ? null : (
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
 )}
 <AdminToolbarPrimaryIconTab
 icon={Plus}
 label={copy.create}
 disabled={busy}
 onClick={() => router.push(`${catalogBases.products}/new`)}
 />
 <ListToolbarMoreMenu disabled={busy} ariaLabel={copy.more}>
 <DropdownMenuItem className="gap-2.5 text-[13px]" onClick={() => setExportOpen(true)}>
 <AdminIcon icon={Download} size="sm" className="shrink-0 opacity-70" aria-hidden />
 {copy.export}
 </DropdownMenuItem>
 <DropdownMenuItem className="gap-2.5 text-[13px]" onClick={() => setImportOpen(true)}>
 <AdminIcon icon={Upload} size="sm" className="shrink-0 opacity-70" aria-hidden />
 {copy.import}
 </DropdownMenuItem>
 {archived ? null : (
 <>
 <DropdownMenuSeparator className="my-1" />
 <DropdownMenuItem className="gap-2.5 text-[13px]" disabled={!selection.someSelected} onClick={() => setSheet("price")}>
 {copy.bulkPrice}
 </DropdownMenuItem>
 <DropdownMenuItem className="gap-2.5 text-[13px]" disabled={!selection.someSelected} onClick={() => setSheet("barcode")}>
 {copy.bulkBarcode}
 </DropdownMenuItem>
 <DropdownMenuItem className="gap-2.5 text-[13px]" disabled={!selection.someSelected} onClick={() => setSheet("stock")}>
 {copy.bulkStock}
 </DropdownMenuItem>
 </>
 )}
 </ListToolbarMoreMenu>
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
 {archived ? null : (
 <ListBulkBarCollapse open={selection.selectMode}>
 <ProductsBulkBar
 selectedCount={selection.selectedIds.size}
 allSelected={selection.allSelected}
 someSelected={selection.someSelected}
 saving={archiving}
 publishedCount={selection.selectedRows.filter((row) => row.status === "published").length}
 draftCount={selection.selectedRows.filter((row) => row.status === "draft").length}
 onSelectAll={selection.selectAll}
 onClearSelection={selection.clearSelection}
 onArchive={() => setPendingIds([...selection.selectedIds])}
 onPrice={() => setSheet("price")}
 onStock={() => setSheet("stock")}
 onBarcode={() => setSheet("barcode")}
 onPublish={() => void setStatuses("published")}
 onUnpublish={() => void setStatuses("draft")}
 onDelete={() => setDeleteIds([...selection.selectedIds])}
 />
 </ListBulkBarCollapse>
 )}
 <ProductsTable
 rows={nav.rows}
 loading={nav.loading}
 archived={archived}
 selectMode={selection.selectMode}
 selectedIds={selection.selectedIds}
 onToggleSelect={selection.toggleSelect}
 onPublish={(id) => void setStatus(id, "published")}
 onUnpublish={(id) => void setStatus(id, "draft")}
 onArchive={(id) => setPendingIds([id])}
 onDelete={(id) => setDeleteIds([id])}
 onClearFilters={
 nav.filters.q || nav.filters.status !== "all" || nav.filters.scope !== "active" || nav.filters.categories.length > 0
 ? () => navigate({ ...nav.filters, q: "", status: "all", scope: "active", categories: [], page: 1 })
 : undefined
 }
 />
 </AdminListCard>
 <ProductExportDialog
 open={exportOpen}
 ids={[...selection.selectedIds]}
 onClose={() => setExportOpen(false)}
 />
 <ProductImportDialog open={importOpen} onClose={() => setImportOpen(false)} onImported={nav.refresh} />
 <BulkPriceSheet open={sheet === "price"} products={selection.selectedRows} onOpenChange={(open) => setSheet(open ? "price" : null)} onApplied={nav.refresh} />
 <BulkStockSheet open={sheet === "stock"} products={selection.selectedRows} onOpenChange={(open) => setSheet(open ? "stock" : null)} onApplied={nav.refresh} />
 <BulkBarcodeSheet open={sheet === "barcode"} products={selection.selectedRows} onOpenChange={(open) => setSheet(open ? "barcode" : null)} onApplied={nav.refresh} />
 <AdminConfirmDialog
 open={deleteIds != null}
 title={copy.deleteTitle}
 description={copy.deleteDescription(deleteIds?.length ?? 0)}
 confirmLabel={copy.deleteSelected}
 cancelLabel={copy.cancel}
 variant="danger"
 loading={archiving}
 onConfirm={() => void confirmDelete()}
 onCancel={() => setDeleteIds(null)}
 />
 <AdminConfirmDialog
 open={pendingIds != null}
 title={copy.archiveTitle}
 description={copy.archiveDescription}
 confirmLabel={copy.archive}
 cancelLabel={copy.cancel}
 variant="warning"
 loading={archiving}
 onConfirm={() => void confirmArchive()}
 onCancel={() => setPendingIds(null)}
 />
 </div>
 )
}
