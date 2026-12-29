"use client"

import { AdminStatCard, AdminStatGrid } from "@/components/admin/shared/admin-stat-card"
import { Archive, CheckCircle2, FileText, Package } from "@/lib/admin/icons"
import { formatAdminNumber } from "@/lib/admin/format/locale"
import { catalogCopy } from "@/features/catalog/copy"
import type { CatalogFilters } from "@/features/catalog/filters"
import type { ProductListSummary } from "@/features/catalog/queries"

const copy = catalogCopy.products.stats

export function ProductStatCards({
 summary,
 filters,
 onNavigate,
}: {
 summary: ProductListSummary
 filters: CatalogFilters
 onNavigate: (next: CatalogFilters) => void
}) {
 const archived = filters.scope === "archived"
 return (
 <AdminStatGrid columns={4}>
 <AdminStatCard
 title={copy.total}
 value={formatAdminNumber(summary.total)}
 numericValue={summary.total}
 numericFormat={formatAdminNumber}
 icon={Package}
 active={filters.scope === "all"}
 onClick={() => onNavigate({ ...filters, scope: "all", status: "all", categories: [], page: 1 })}
 />
 <AdminStatCard
 title={copy.published}
 value={formatAdminNumber(summary.published)}
 numericValue={summary.published}
 numericFormat={formatAdminNumber}
 icon={CheckCircle2}
 active={filters.scope === "active" && filters.status === "published"}
 onClick={() =>
 onNavigate({
 ...filters,
 scope: "active",
 status: filters.scope === "active" && filters.status === "published" ? "all" : "published",
 page: 1,
 })
 }
 />
 <AdminStatCard
 title={copy.draft}
 value={formatAdminNumber(summary.draft)}
 numericValue={summary.draft}
 numericFormat={formatAdminNumber}
 icon={FileText}
 active={filters.scope === "active" && filters.status === "draft"}
 onClick={() =>
 onNavigate({
 ...filters,
 scope: "active",
 status: filters.scope === "active" && filters.status === "draft" ? "all" : "draft",
 page: 1,
 })
 }
 />
 <AdminStatCard
 title={copy.archived}
 value={formatAdminNumber(summary.archived)}
 numericValue={summary.archived}
 numericFormat={formatAdminNumber}
 icon={Archive}
 active={archived}
 onClick={() =>
 onNavigate({ ...filters, scope: archived ? "active" : "archived", status: "all", page: 1 })
 }
 />
 </AdminStatGrid>
 )
}
