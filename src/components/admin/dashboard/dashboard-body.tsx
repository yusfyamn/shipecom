"use client"

import Link from "next/link"
import { useRouter } from "next/navigation"
import { Package } from "lucide-react"
import { AdminIcon } from "@/components/admin/shared/admin-icon"
import { AdminCard } from "@/components/admin/shared/admin-surface"
import { AdminListCard } from "@/components/admin/shared/admin-list-card"
import { adminListRowHover, adminListRowPad, isInteractiveRowTarget } from "@/components/admin/shared/admin-list-utils"
import { OrderFulfillmentListLabel } from "@/components/admin/shared/admin-order-status-badge"
import { formatCurrency, formatOrderListDateTime, OrderItemCountBadge } from "@/components/admin/order-list/list-display"
import { Table, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { adminSurface } from "@/lib/admin/ui/surface-classes"
import { adminRoutes } from "@/config/admin-routes"
import { dashboardCopy as copy } from "@/features/dashboard/copy"
import { DASHBOARD_STATUSES, type DashboardStatus, type DashboardTopProduct } from "@/features/dashboard/types"
import { orderStatusLabel } from "@/features/orders/status"
import type { OrderRecord } from "@/server/db/types"
import { cn, formatPrice } from "@/lib/utils"

/**
 * Bar color per status. The badge colors cannot fill a column: the wash is
 * near white and the ink is a dark text color, so a bar painted with either
 * is washed out or a solid block. The chart ramp's 400 stop is the same hue
 * at the strength a bar needs, and it holds in both themes.
 */
const STATUS_BAR: Record<DashboardStatus, string> = {
 pending: "bg-(--color-yellow-400)",
 processing: "bg-(--color-teal-400)",
 shipped: "bg-(--color-purple-400)",
 delivered: "bg-(--color-emerald-400)",
 cancelled: "bg-(--color-rose-400)",
 refunded: "bg-(--color-orange-400)",
}

function CardHeading({ title, hint, href }: { title: string; hint: string; href?: string }) {
 return (
 <div className="admin-card-title">
 <div className="min-w-0">
 <h2 className="!text-headline-medium !font-medium !text-foreground">{title}</h2>
 <p className="text-caption-2-regular text-muted-foreground">{hint}</p>
 </div>
 {href ? (
 <Link href={href} className="shrink-0 text-caption-1-medium text-muted-foreground hover:text-foreground">
 {copy.viewAll}
 </Link>
 ) : null}
 </div>
 )
}

export function DashboardStatusBreakdown({ counts }: { counts: Record<DashboardStatus, number> }) {
 const peak = Math.max(1, ...DASHBOARD_STATUSES.map((status) => counts[status]))
 const total = DASHBOARD_STATUSES.reduce((sum, status) => sum + counts[status], 0)
 return (
 <AdminCard className="admin-form-card flex h-full flex-col">
 <CardHeading title={copy.statuses} hint={copy.statusesHint} />
 {total === 0 ? (
 <p className="px-5 py-8 text-sm text-muted-foreground">{copy.noOrders}</p>
 ) : (
 <ul className="flex flex-1 items-end gap-2 px-5 pb-4 pt-3">
 {DASHBOARD_STATUSES.map((status) => {
 const value = counts[status]
 return (
 <li key={status} className="group flex min-w-0 flex-1 flex-col items-center gap-2">
 <span className="text-caption-1-medium tabular-nums text-foreground">{value}</span>
 <span className="flex h-44 w-10 flex-col justify-end overflow-hidden rounded-lg bg-foreground/6 group-hover:bg-foreground/12 dark:bg-foreground/10 dark:group-hover:bg-foreground/16">
 <span
 className={cn("block w-full rounded-lg", STATUS_BAR[status])}
 style={{ height: `${Math.max(value > 0 ? 8 : 0, (value / peak) * 100)}%` }}
 />
 </span>
 <span className="w-full truncate text-center text-caption-2-regular text-muted-foreground">
 {orderStatusLabel(status)}
 </span>
 </li>
 )
 })}
 </ul>
 )}
 </AdminCard>
 )
}

export function DashboardTopProducts({ products }: { products: DashboardTopProduct[] }) {
 const peak = Math.max(1, ...products.map((product) => product.revenueMinor))
 return (
 <AdminCard className="admin-form-card flex h-full flex-col">
 <CardHeading title={copy.topProducts} hint={copy.topProductsHint} href={adminRoutes.products} />
 {products.length === 0 ? (
 <p className="px-5 py-8 text-sm text-muted-foreground">{copy.noSales}</p>
 ) : (
 <ul className="flex flex-col px-3 pt-1 pb-3">
 {products.map((product, index) => (
 <li key={product.productId}>
 <Link
 href={adminRoutes.productEdit(product.productId)}
 className="group relative flex items-center gap-3 overflow-hidden rounded-lg px-2 py-1.5"
 >
 <span
 aria-hidden
 className="absolute inset-y-1 rounded-md bg-foreground/6 group-hover:bg-foreground/12 dark:bg-foreground/10 dark:group-hover:bg-foreground/16"
 style={{ left: "0.375rem", width: `calc(${Math.max(6, (product.revenueMinor / peak) * 100)}% - 0.75rem)` }}
 />
 <span className="relative w-4 shrink-0 text-center text-caption-2-medium tabular-nums text-muted-foreground">
 {index + 1}
 </span>
 {product.thumbnailUrl ? (
 // eslint-disable-next-line @next/next/no-img-element
 <img
 src={product.thumbnailUrl}
 alt=""
 className="relative h-9 aspect-[3/4] w-auto shrink-0 rounded-md border border-border object-cover"
 />
 ) : (
 <span className="relative flex h-9 aspect-[3/4] w-auto shrink-0 items-center justify-center rounded-md border border-border bg-muted">
 <AdminIcon icon={Package} size="sm" className="text-muted-foreground/50" />
 </span>
 )}
 <span className="relative min-w-0 flex-1">
 <span className="block truncate text-body-2-medium text-foreground">{product.title}</span>
 <span className="text-caption-2-regular tabular-nums text-muted-foreground">
 {copy.units(product.unitsSold)}
 </span>
 </span>
 <span className="relative shrink-0 text-body-2-medium tabular-nums text-foreground">
 {formatPrice(product.revenueMinor)}
 </span>
 </Link>
 </li>
 ))}
 </ul>
 )}
 </AdminCard>
 )
}

/**
 * Column widths, in the orders list's own order: number, date, customer,
 * items, status, total. The same fixed measures that table uses. A flexible
 * column swallows every spare pixel and opens one hole down the middle, so
 * none of these grows on its own; the fixed layout shares the spare width.
 */
const RECENT_ORDER_COLUMNS = ["6.75rem", "12.25rem", "13.5rem", "5.25rem", "8.75rem", "7rem"] as const

export function DashboardRecentOrders({ orders }: { orders: OrderRecord[] }) {
 const router = useRouter()
 const rowPad = adminListRowPad.collapsed
 return (
 <AdminListCard
 header={<CardHeading title={copy.recentOrders} hint={copy.recentOrdersHint} href={adminRoutes.orders} />}
 >
 {orders.length === 0 ? (
 <p className="px-5 py-8 text-sm text-muted-foreground">{copy.noRecentOrders}</p>
 ) : (
 <Table>
 <colgroup>
 {RECENT_ORDER_COLUMNS.map((width, index) => (
 <col key={index} style={{ width }} />
 ))}
 </colgroup>
 <TableHeader>
 <TableRow className="bg-(--card-bg-outer) hover:bg-(--card-bg-outer) [--table-header-divider:var(--table-row-divider)]">
 <TableHead className={cn(adminSurface.tableHeadList, "whitespace-nowrap bg-(--card-bg-outer) !pl-(--card-header-px)")}>{copy.columns.order}</TableHead>
 <TableHead className={cn(adminSurface.tableHeadList, adminSurface.tableColHideLg, "bg-(--card-bg-outer)")}>{copy.columns.date}</TableHead>
 <TableHead className={cn(adminSurface.tableHeadList, "bg-(--card-bg-outer)")}>{copy.columns.customer}</TableHead>
 <TableHead className={cn(adminSurface.tableHeadList, adminSurface.tableColHideMd, "bg-(--card-bg-outer) !pl-0")}>{copy.columns.items}</TableHead>
 <TableHead className={cn(adminSurface.tableHeadList, adminSurface.tableColHideMd, "bg-(--card-bg-outer)")}>{copy.columns.status}</TableHead>
 <TableHead className={cn(adminSurface.tableHeadList, "whitespace-nowrap bg-(--card-bg-outer)")}>{copy.columns.total}</TableHead>
 </TableRow>
 </TableHeader>
 <tbody data-slot="table-body" className="[&_tr:last-child]:border-0 [&_tr:last-child>td]:border-b-0">
 {orders.map((order) => (
 <tr
 key={order.id}
 data-slot="table-row"
 onClick={(event) => {
 if (isInteractiveRowTarget(event.target)) return
 router.push(adminRoutes.orderDetail(order.id))
 }}
 className={cn("cursor-pointer border-b transition-colors", adminListRowHover)}
 >
 <td className={cn(rowPad, "whitespace-nowrap align-middle !pl-(--card-header-px)")}>
 <Link
 href={adminRoutes.orderDetail(order.id)}
 className="admin-order-no tabular-nums underline-offset-2 hover:underline"
 >
 #{order.displayId}
 </Link>
 </td>
 <td
 className={cn(rowPad, adminSurface.tableColHideLg, "align-middle whitespace-nowrap text-caption-1-regular tabular-nums")}
 style={{ color: "var(--fg-subtle)" }}
 >
 {formatOrderListDateTime(order.createdAt)}
 </td>
 <td className={cn(rowPad, "min-w-0 align-middle")}>
 <span className="block min-w-0 truncate text-body-medium" style={{ color: "var(--fg-base)" }}>
 {order.customerName || "Guest customer"}
 </span>
 </td>
 <td className={cn(rowPad, adminSurface.tableColHideMd, "align-middle whitespace-nowrap !pl-0")}>
 <OrderItemCountBadge count={order.itemCount} />
 </td>
 <td className={cn(rowPad, adminSurface.tableColHideMd, "align-middle whitespace-nowrap")}>
 <OrderFulfillmentListLabel status={order.status} />
 </td>
 <td
 className={cn(rowPad, "align-middle text-body-medium whitespace-nowrap tabular-nums")}
 style={{ color: "var(--fg-base)" }}
 >
 {formatCurrency(order.totalAmount, order.currencyCode)}
 </td>
 </tr>
 ))}
 </tbody>
 </Table>
 )}
 </AdminListCard>
 )
}
