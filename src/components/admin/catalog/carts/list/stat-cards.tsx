"use client"

import { Clock, Mail, ShoppingCart, Wallet } from "@/lib/admin/icons"
import { AdminStatCard, AdminStatGrid } from "@/components/admin/shared/admin-stat-card"
import { adminStatCardMoneyMinor } from "@/lib/admin/format/format-compact-currency"
import { formatAdminNumber } from "@/lib/admin/format/locale"
import { catalogCopy } from "@/features/catalog/copy"
import type { CatalogFilters } from "@/features/catalog/filters"
import type { CartListSummary } from "@/features/catalog/queries"

const copy = catalogCopy.abandonedCarts.stats

export function CartStatCards({
 summary,
 filters,
 onNavigate,
}: {
 summary: CartListSummary
 filters: CatalogFilters
 onNavigate: (next: CatalogFilters) => void
}) {
 const overview = filters.status === "all" && filters.scope === "active" && !filters.q.trim()
 return (
 <AdminStatGrid columns={4}>
 <AdminStatCard
 title={copy.total}
 value={formatAdminNumber(summary.total)}
 numericValue={summary.total}
 numericFormat={formatAdminNumber}
 icon={ShoppingCart}
 active={overview}
 onClick={() => onNavigate({ ...filters, status: "all", scope: "active", q: "", page: 1 })}
 />
 <AdminStatCard
 title={copy.recoverable}
 value={formatAdminNumber(summary.recoverable)}
 numericValue={summary.recoverable}
 numericFormat={formatAdminNumber}
 icon={Mail}
 />
 <AdminStatCard
 title={copy.value}
 {...adminStatCardMoneyMinor(summary.valueMinor)}
 numericValue={summary.valueMinor}
 icon={Wallet}
 />
 <AdminStatCard
 title={copy.awaiting}
 value={formatAdminNumber(summary.awaiting)}
 numericValue={summary.awaiting}
 numericFormat={formatAdminNumber}
 icon={Clock}
 active={filters.scope === "awaiting"}
 onClick={() =>
 onNavigate({ ...filters, scope: filters.scope === "awaiting" ? "active" : "awaiting", page: 1 })
 }
 />
 </AdminStatGrid>
 )
}
