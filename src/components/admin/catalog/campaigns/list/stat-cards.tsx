"use client"

import { Calendar, CheckCircle2, History, Megaphone } from "@/lib/admin/icons"
import { AdminStatCard, AdminStatGrid } from "@/components/admin/shared/admin-stat-card"
import { formatAdminNumber } from "@/lib/admin/format/locale"
import { catalogCopy } from "@/features/catalog/copy"
import type { CatalogFilters } from "@/features/catalog/filters"

const copy = catalogCopy.campaigns.stats

export type CampaignStats = { total: number; active: number; scheduled: number; expired: number }

const cards = [
  { key: "total", status: "all", title: copy.total, icon: Megaphone },
  { key: "active", status: "active", title: copy.active, icon: CheckCircle2 },
  { key: "scheduled", status: "scheduled", title: copy.scheduled, icon: Calendar },
  { key: "expired", status: "expired", title: copy.expired, icon: History },
] as const

export function CampaignStatCards({
 stats,
 filters,
 onNavigate,
}: {
 stats: CampaignStats
 filters: CatalogFilters
 onNavigate: (next: CatalogFilters) => void
}) {
 return (
 <AdminStatGrid columns={4}>
 {cards.map((card) => (
 <AdminStatCard
 key={card.key}
 title={card.title}
 value={formatAdminNumber(stats[card.key])}
 numericValue={stats[card.key]}
 numericFormat={formatAdminNumber}
          icon={card.icon}
 active={filters.status === card.status}
 onClick={() => onNavigate({ ...filters, status: card.status, page: 1 })}
 />
 ))}
 </AdminStatGrid>
 )
}
