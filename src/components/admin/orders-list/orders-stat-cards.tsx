"use client"

import { Archive, CheckCircle, ShoppingBag, Wallet } from "@/lib/admin/icons"
import { AdminStatCard, AdminStatGrid } from "@/components/admin/shared/admin-stat-card"
import { adminStatCardMoneyMinor } from "@/lib/admin/format/format-compact-currency"
import { formatAdminNumber } from "@/lib/admin/format/locale"
import type { AdminOrdersSummary } from "@/features/orders/types"
import type { AdminOrdersFilters } from "@/features/orders/filters"
import { orderCopy as copy } from "@/features/orders/copy"

type Props = {
  summary: AdminOrdersSummary
  filters: AdminOrdersFilters
  isOverviewActive: boolean
  onResetFilters: () => void
  onNavigate: (next: AdminOrdersFilters) => void
}

export function OrdersStatCards({ summary, filters, isOverviewActive, onResetFilters, onNavigate }: Props) {
  return (
    <AdminStatGrid>
      <AdminStatCard
        title={copy.stats.totalOrders}
        value={formatAdminNumber(summary.totalOrders)}
        numericValue={summary.totalOrders}
        numericFormat={(v) => formatAdminNumber(v)}
        icon={ShoppingBag}
        active={isOverviewActive}
        onClick={onResetFilters}
      />
      <AdminStatCard
        title={copy.stats.revenue}
        {...adminStatCardMoneyMinor(summary.revenueMinor)}
        numericValue={summary.revenueMinor}
        icon={Wallet}
      />
      <AdminStatCard
        title={copy.stats.delivered}
        value={formatAdminNumber(summary.deliveredCount ?? 0)}
        numericValue={summary.deliveredCount ?? 0}
        numericFormat={(v) => formatAdminNumber(v)}
        icon={CheckCircle}
        active={filters.status === "delivered"}
        onClick={() =>
          onNavigate({
            ...filters,
            status: filters.status === "delivered" ? "all" : "delivered",
            page: 1,
          })
        }
      />
      <AdminStatCard
        title={copy.stats.archived}
        value={formatAdminNumber(summary.archivedCount ?? 0)}
        numericValue={summary.archivedCount ?? 0}
        numericFormat={(v) => formatAdminNumber(v)}
        icon={Archive}
        active={filters.scope === "archived"}
        onClick={() =>
          onNavigate({
            ...filters,
            scope: filters.scope === "archived" ? "active" : "archived",
            page: 1,
          })
        }
      />
    </AdminStatGrid>
  )
}
