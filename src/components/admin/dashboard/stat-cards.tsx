"use client"

import { CircleDollarSign, ReceiptText, ShoppingBag, Users } from "lucide-react"
import { AdminStatCard, AdminStatGrid } from "@/components/admin/shared/admin-stat-card"
import { adminRoutes } from "@/config/admin-routes"
import { dashboardCopy as copy } from "@/features/dashboard/copy"
import type { DashboardData } from "@/features/dashboard/queries"
import type { DashboardDay } from "@/features/dashboard/types"
import { adminStatCardMoneyMinor } from "@/lib/admin/format/format-compact-currency"

type Props = Omit<DashboardData, "topProducts" | "statusCounts" | "recentOrders">

// Group longer ranges into at most 36 equal-time columns. Compute averages
// from totals so a quiet day never outweighs a busy one.
function buckets(series: DashboardDay[]) {
  const count = Math.min(36, series.length)
  return Array.from({ length: count }, (_, i) => {
    const start = Math.floor(i * series.length / count)
    const end = Math.floor((i + 1) * series.length / count)
    let revenue = 0, orders = 0, customers = 0
    for (const day of series.slice(start, end)) {
      revenue += day.revenueMinor
      orders += day.orders
      customers += day.newCustomers
    }
    return { revenue, orders, customers, average: orders ? revenue / orders : 0 }
  })
}

function DotTrend({ values, accent }: { values: number[]; accent: string }) {
  const peak = Math.max(1, ...values)
  return (
    <svg aria-hidden="true" className="mt-1 h-9 w-full" width="100%" height="36">
      {values.map((value, i) => {
        const x = ((i + 0.5) / values.length) * 100 + "%"
        const height = Math.ceil(6 * value / peak)
        return (
          <g key={i} strokeWidth="2.4" strokeLinecap="round" strokeDasharray="0.01 5.99">
            <line x1={x} x2={x} y1="33" y2="2" stroke="currentColor" className="text-foreground/10" />
            {height > 0 && (
              <line x1={x} x2={x} y1="33" y2={38 - height * 6} stroke="currentColor" className={accent} />
            )}
          </g>
        )
      })}
    </svg>
  )
}

export function DashboardStatCards(props: Props) {
  const trend = buckets(props.series)
  const metrics = [
    { key: "revenue", title: copy.revenue, icon: CircleDollarSign, accent: "text-orange-500",
      value: props.revenueMinor, previous: props.previousRevenueMinor },
    { key: "orders", title: copy.orders, icon: ReceiptText, accent: "text-(--palette-brand-500)",
      value: props.ordersCount, previous: props.previousOrdersCount },
    { key: "average", title: copy.averageOrder, icon: ShoppingBag, accent: "text-violet-500",
      value: props.averageOrderMinor, previous: props.previousAverageOrderMinor },
    { key: "customers", title: copy.newCustomers, icon: Users, accent: "text-emerald-500",
      value: props.newCustomers, previous: props.previousNewCustomers },
  ] as const

  return (
    <AdminStatGrid>
      {metrics.map(({ key, title, icon, accent, value, previous }) => (
        <AdminStatCard
          key={key}
          title={title}
          icon={icon}
          accent={accent}
          numericValue={value}
          {...(key === "average" || key === "revenue" ? adminStatCardMoneyMinor(value) : { value: String(value) })}
          href={key === "customers" ? adminRoutes.customers : adminRoutes.orders}
          comparisonLabel={copy.previousPeriod}
          pct={previous ? Math.round((value - previous) / previous * 100) : null}
        >
          {trend.length > 1 && <DotTrend values={trend.map(point => point[key])} accent={accent} />}
        </AdminStatCard>
      ))}
    </AdminStatGrid>
  )
}
