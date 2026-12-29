import { dashboardCopy as copy } from "./copy"
import { dateFilterTooltipLabel } from "@/lib/admin/format/date-filter-tooltip"
import { DashboardToolbar } from "@/components/admin/dashboard/dashboard-toolbar"
import { DashboardStatCards } from "@/components/admin/dashboard/stat-cards"
import {
	DashboardRecentOrders,
	DashboardStatusBreakdown,
	DashboardTopProducts,
} from "@/components/admin/dashboard/dashboard-body"
import { DashboardSalesChart } from "@/components/admin/dashboard/sales-chart"
import { loadDashboard } from "@/features/dashboard/queries"
import type { DashboardRange } from "@/features/dashboard/range"

export async function DashboardView({ range }: { range: DashboardRange }) {
	let data: Awaited<ReturnType<typeof loadDashboard>> | null = null
	try {
		data = await loadDashboard(range)
	} catch {
		data = null
	}
	if (!data) {
		return (
			<p className="text-sm text-muted-foreground">
				Could not load the dashboard. Make sure you ran{" "}
				<code className="text-xs">npm run db:seed</code>.
			</p>
		)
	}

	return (
		<div className="admin-dashboard flex flex-1 flex-col gap-4">
			<div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h1 className="text-xl font-semibold tracking-tight text-foreground">{copy.overview}</h1>
                <p className="text-sm text-muted-foreground">
                  {dateFilterTooltipLabel(data.series[0]?.date ?? "", data.series.at(-1)?.date ?? "")}
                </p>
              </div>
              <DashboardToolbar range={range} />
            </div>
			<DashboardStatCards
                series={data.series}
				revenueMinor={data.revenueMinor}
				previousRevenueMinor={data.previousRevenueMinor}
				ordersCount={data.ordersCount}
				previousOrdersCount={data.previousOrdersCount}
				averageOrderMinor={data.averageOrderMinor}
				previousAverageOrderMinor={data.previousAverageOrderMinor}
				newCustomers={data.newCustomers}
				previousNewCustomers={data.previousNewCustomers}
			/>
			<DashboardSalesChart series={data.series} />
			<div className="grid grid-cols-1 items-stretch gap-4 xl:grid-cols-2">
				<DashboardTopProducts products={data.topProducts} />
				<DashboardStatusBreakdown counts={data.statusCounts} />
			</div>
			<DashboardRecentOrders orders={data.recentOrders} />
		</div>
	)
}
