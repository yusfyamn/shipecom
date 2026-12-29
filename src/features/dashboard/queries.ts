import { and, count, desc, eq, gte, isNull, lt, sql } from "drizzle-orm"
import { requirePermission } from "@/server/auth/permissions"
import { getDb } from "@/server/db/drizzle"
import { customers, orderItems, orders, products } from "@/server/db/schema"
import { galleryFirst } from "@/server/db/catalog/catalog-products-query"
import { ordersStore, type OrdersPageQuery } from "@/server/db/orders-store"
import type { OrderRecord } from "@/server/db/types"
import { resolveDashboardPeriod, shiftIsoDate, type DashboardRange } from "@/features/dashboard/range"
import {
 DASHBOARD_STATUSES,
 type DashboardDay,
 type DashboardStatus,
 type DashboardTopProduct,
} from "@/features/dashboard/types"

export type DashboardData = {
 revenueMinor: number
 previousRevenueMinor: number
 ordersCount: number
 previousOrdersCount: number
 averageOrderMinor: number
 previousAverageOrderMinor: number
 newCustomers: number
 previousNewCustomers: number
 statusCounts: Record<DashboardStatus, number>
 series: DashboardDay[]
 topProducts: DashboardTopProduct[]
 recentOrders: OrderRecord[]
}

function baseQuery(overrides: Partial<OrdersPageQuery>): OrdersPageQuery {
 return {
 q: "",
 status: [],
 scope: "active",
 customerType: "all",
 amountMinMinor: null,
 amountMaxMinor: null,
 dateFrom: "",
 dateTo: "",
 sortBy: "createdAt",
 sortDir: "desc",
 page: 1,
 pageSize: 10,
 ...overrides,
 }
}

/** Start of a store day, as the timestamp the order rows are compared against. */
function dayStart(iso: string): string {
 return `${iso}T00:00:00.000Z`
}

/** End of a store day. The next midnight, so the last day is included whole. */
function dayEnd(iso: string): string {
 return `${shiftIsoDate(iso, 1)}T00:00:00.000Z`
}

export async function loadDashboard(range: DashboardRange): Promise<DashboardData> {
 await requirePermission("dashboard")
 const db = getDb()
 const today = new Date().toISOString().slice(0, 10)
 const { from, to, previousTo, days } = resolveDashboardPeriod(range, today)
 const previousFrom = shiftIsoDate(from, -days)
 const currentStart = dayStart(from)
 const currentEnd = dayEnd(to)
 const previousStart = dayStart(previousFrom)
 const previousEnd = dayEnd(previousTo)

 const [current, previous, recent, statusRows, seriesRows, productRows, customerRows] =
 await Promise.all([
 ordersStore.summarize(baseQuery({ dateFrom: currentStart, dateTo: currentEnd })),
 ordersStore.summarize(baseQuery({ dateFrom: previousStart, dateTo: previousEnd })),
 ordersStore.queryPage(baseQuery({})),
 db
 .select({ status: orders.status, value: count() })
 .from(orders)
 .where(
 and(
 isNull(orders.archivedAt),
 gte(orders.createdAt, currentStart),
 lt(orders.createdAt, currentEnd),
 ),
 )
 .groupBy(orders.status),
 db
 .select({
 date: sql<string>`to_char(${orders.createdAt} at time zone 'UTC', 'YYYY-MM-DD')`,
 revenueMinor: sql<number>`coalesce(sum(${orders.totalAmountMinor}) filter (where ${orders.paymentStatus} = 'captured'), 0)::int`,
 ordersCount: count(),
 })
 .from(orders)
 .where(
 and(
 isNull(orders.archivedAt),
 gte(orders.createdAt, previousStart),
 lt(orders.createdAt, currentEnd),
 ),
 )
 .groupBy(sql`1`)
 .orderBy(sql`1`),
 db
 .select({
 productId: products.id,
 title: products.title,
 thumbnail: sql<string | null>`(${products.metadata}->'galleryUrls'->>0)`,
 unitsSold: sql<number>`coalesce(sum(${orderItems.quantity}), 0)::int`,
 revenueMinor: sql<number>`coalesce(sum(${orderItems.quantity} * coalesce(${orderItems.unitAmountMinor}, ${products.priceAmountMinor})), 0)::int`,
 })
 .from(orderItems)
 .innerJoin(orders, eq(orders.id, orderItems.orderId))
 // Checkout writes the product id. A line typed by hand, and the seeded demo
 // orders, only carry the product's name, so those match on the title.
 .innerJoin(
 products,
 sql`${products.id} = ${orderItems.productId} or (${orderItems.productId} is null and lower(${products.title}) = lower(${orderItems.name}))`,
 )
 .where(
 and(
 isNull(orders.archivedAt),
 isNull(products.archivedAt),
 eq(orders.paymentStatus, "captured"),
 gte(orders.createdAt, currentStart),
 lt(orders.createdAt, currentEnd),
 ),
 )
 .groupBy(products.id, products.title, sql`${products.metadata}->'galleryUrls'->>0`)
 .orderBy(desc(sql`sum(${orderItems.quantity})`))
 .limit(5),
 db
 .select({
 date: sql<string>`to_char(${customers.createdAt} at time zone 'UTC', 'YYYY-MM-DD')`,
 signups: count(),
 })
 .from(customers)
 .where(and(isNull(customers.archivedAt), gte(customers.createdAt, previousStart), lt(customers.createdAt, currentEnd)))
 .groupBy(sql`1`),
 ])

 const statusCounts = Object.fromEntries(DASHBOARD_STATUSES.map((status) => [status, 0])) as Record<
 DashboardStatus,
 number
 >
 for (const row of statusRows) {
 if (row.status in statusCounts) statusCounts[row.status as DashboardStatus] = Number(row.value)
 }

 const signups = new Map(customerRows.map(row => [row.date, row.signups]))
 const byDay = new Map(seriesRows.map((row) => [row.date, row]))
 const series: DashboardDay[] = []
 for (let offset = 0; offset < days; offset += 1) {
 const date = shiftIsoDate(from, offset)
 const row = byDay.get(date)
 const previous = byDay.get(shiftIsoDate(previousFrom, offset))
 series.push({
 date,
 newCustomers: signups.get(date) ?? 0,
 revenueMinor: Number(row?.revenueMinor ?? 0),
 orders: Number(row?.ordersCount ?? 0),
 previousRevenueMinor: Number(previous?.revenueMinor ?? 0),
 })
 }

 return {
 revenueMinor: current.revenueMinor,
 previousRevenueMinor: previous.revenueMinor,
 ordersCount: current.total,
 previousOrdersCount: previous.total,
 averageOrderMinor: current.total > 0 ? Math.round(current.revenueMinor / current.total) : 0,
 previousAverageOrderMinor: previous.total > 0 ? Math.round(previous.revenueMinor / previous.total) : 0,
 newCustomers: series.reduce((sum, day) => sum + day.newCustomers, 0),
 previousNewCustomers: customerRows.reduce((sum, row) => row.date < from ? sum + row.signups : sum, 0),
 statusCounts,
 series,
 topProducts: productRows.map((row) => ({
 productId: row.productId,
 title: row.title ?? "",
 thumbnailUrl: galleryFirst(row.thumbnail ? { galleryUrls: [row.thumbnail] } : null),
 unitsSold: Number(row.unitsSold),
 revenueMinor: Number(row.revenueMinor),
 })),
 recentOrders: recent.rows,
 }
}
