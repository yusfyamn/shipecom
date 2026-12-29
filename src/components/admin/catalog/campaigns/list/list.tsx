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
import { useListNavigation } from "@/features/list-kit"
import { catalogCopy } from "@/features/catalog/copy"
import { adminRoutes } from "@/config/admin-routes"
import { catalogBases, catalogFiltersToHref, type CatalogFilters } from "@/features/catalog/filters"
import { CATALOG_PAGE_SIZE } from "@/features/catalog/page-size"
import type { AdminFilterChip } from "@/components/admin/shared/admin-active-filter-chips"
import { deleteCampaignAction, setCampaignStatusAction } from "@/features/catalog/campaigns/campaign-actions"
import { CampaignFilterMenu } from "@/components/admin/catalog/campaigns/list/filter-menu"
import { CampaignStatCards, type CampaignStats } from "@/components/admin/catalog/campaigns/list/stat-cards"
import { CampaignsTable } from "@/components/admin/catalog/campaigns/list/table"
import type { CampaignRow } from "@/components/admin/catalog/lists"

const copy = catalogCopy.campaigns

const statusLabels: Record<string, string> = {
 active: catalogCopy.status.active,
 scheduled: catalogCopy.status.scheduled,
 expired: catalogCopy.status.expired,
 disabled: catalogCopy.status.disabled,
}

function filterChips(filters: CatalogFilters): AdminFilterChip[] {
 const label = statusLabels[filters.status]
 return label ? [{ key: "status", label }] : []
}

export function CampaignsList({
 initialFilters,
 initialRows,
 initialTotal,
 initialSummary,
}: {
 initialFilters: CatalogFilters
 initialRows: CampaignRow[]
 initialTotal: number
 initialSummary?: CampaignStats
}) {
 const router = useRouter()
 const nav = useListNavigation<CatalogFilters, CampaignRow>({
 initialFilters,
 initialData: { rows: initialRows, total: initialTotal },
 toHref: (filters) => catalogFiltersToHref(catalogBases.campaigns, filters),
 pageSize: CATALOG_PAGE_SIZE,
 })
 const [search, setSearch] = useState(initialFilters.q)
 const [deleteTarget, setDeleteTarget] = useState<CampaignRow | null>(null)
 const [saving, setSaving] = useState(false)

 const filtered = nav.filters.status !== "all" || nav.filters.q.trim() !== ""

 function navigate(next: CatalogFilters) {
 nav.navigateFilters(next)
 }

 async function setStatus(row: CampaignRow, next: "active" | "disabled") {
 if (row.status === next) return
 const result = await setCampaignStatusAction(row.id, next)
 if (!result.ok) {
 toast.error(result.error)
 return
 }
 toast.success(copy.saved)
 nav.refresh()
 }

 async function confirmDelete() {
 if (!deleteTarget) return
 setSaving(true)
 const result = await deleteCampaignAction(deleteTarget.id)
 setSaving(false)
 setDeleteTarget(null)
 if (!result.ok) {
 toast.error(result.error)
 return
 }
 toast.success(copy.deleted)
 nav.refresh()
 }

 const stats = initialSummary ?? { total: 0, active: 0, scheduled: 0, expired: 0 }
 const busy = nav.isPending && !nav.refreshing

 return (
 <div className="flex flex-col gap-5">
 <CampaignStatCards stats={stats} filters={nav.filters} onNavigate={navigate} />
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
 onRefresh={nav.refresh}
 refreshing={nav.refreshing}
 lastUpdated={nav.lastUpdated}
 actions={
 <>
 <CampaignFilterMenu
 status={nav.filters.status}
 disabled={busy}
 onApply={(status) => navigate({ ...nav.filtersRef.current, status, page: 1 })}
 />
 <AdminToolbarPrimaryIconTab
 icon={Plus}
 label={copy.create}
 disabled={busy}
 onClick={() => router.push(adminRoutes.campaignsNew)}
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
 <CampaignsTable
 rows={nav.rows}
 loading={nav.loading}
 filtered={filtered}
 onSetStatus={(row, next) => void setStatus(row, next)}
 onDelete={setDeleteTarget}
 onClearFilters={filtered ? () => navigate({ ...nav.filtersRef.current, q: "", status: "all", page: 1 }) : undefined}
 />
 </AdminListCard>

 <AdminConfirmDialog
 open={deleteTarget !== null}
 title={copy.deleteTitle}
 description={deleteTarget ? copy.deleteDescription(deleteTarget.name?.trim() || deleteTarget.code) : undefined}
 confirmLabel={copy.delete}
 cancelLabel={copy.cancel}
 variant="danger"
 loading={saving}
 onConfirm={() => void confirmDelete()}
 onCancel={() => setDeleteTarget(null)}
 />
 </div>
 )
}
