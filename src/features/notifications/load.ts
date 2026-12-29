import { and, asc, desc, eq, gt, isNull, lte } from "drizzle-orm"
import { adminRoutes } from "@/config/admin-routes"
import { formatPrice } from "@/lib/utils"
import { getDb } from "@/server/db/drizzle"
import { abandonedCarts, orders, productVariants, products } from "@/server/db/schema"
import type { Permission } from "@/server/auth/permission-catalog"

export type NoticeKind = "stock" | "order" | "system"

export type PanelNotice = {
 id: string
 kind: NoticeKind
 href: string
 title: string
 detail: string
 when: string
 fresh: boolean
}

type Draft = {
 id: string
 kind: NoticeKind
 href: string
 title: string
 detail: string
 at: string
}

function ageLabel(iso: string, now: number): string {
 const then = new Date(iso).getTime()
 if (!Number.isFinite(then)) return ""
 const minutes = Math.round((now - then) / 60000)
 if (minutes < 1) return "Just now"
 if (minutes < 60) return `${minutes}m ago`
 const hours = Math.round(minutes / 60)
 if (hours < 24) return `${hours}h ago`
 return `${Math.round(hours / 24)}d ago`
}

const LOW_STOCK = 5

async function stockNotices(): Promise<Draft[]> {
 const db = getDb()
 const rows = await db
 .select({
 id: productVariants.id,
 productId: products.id,
 title: products.title,
 size: productVariants.size,
 stock: productVariants.stockQuantity,
 at: productVariants.updatedAt,
 })
 .from(productVariants)
 .innerJoin(products, eq(products.id, productVariants.productId))
 .where(and(isNull(products.archivedAt), lte(productVariants.stockQuantity, LOW_STOCK)))
 .orderBy(asc(productVariants.stockQuantity))
 .limit(6)

 return rows.map((row) => {
 const size = row.size ? `Size ${row.size}` : "One size"
 const out = row.stock <= 0
 return {
 id: `stock:${row.id}`,
 kind: "stock" as const,
 href: adminRoutes.productEdit(row.productId),
 title: out ? "Out of stock" : "Low stock warning",
 detail: out
 ? `${row.title} (${size}) is now out of stock.`
 : `${row.title} (${size}) has ${row.stock} units left.`,
 at: row.at,
 }
 })
}

async function orderNotices(currency: string): Promise<Draft[]> {
 const db = getDb()
 const [refunds, waiting, carts] = await Promise.all([
 db
 .select({
 id: orders.id,
 displayId: orders.displayId,
 total: orders.totalAmountMinor,
 currency: orders.currencyCode,
 at: orders.updatedAt,
 })
 .from(orders)
 .where(and(eq(orders.status, "refunded"), isNull(orders.archivedAt)))
 .orderBy(desc(orders.updatedAt))
 .limit(3),
 db
 .select({
 id: orders.id,
 displayId: orders.displayId,
 at: orders.createdAt,
 })
 .from(orders)
 .where(and(eq(orders.status, "processing"), isNull(orders.trackingNumber), isNull(orders.archivedAt)))
 .orderBy(desc(orders.createdAt))
 .limit(3),
 db
 .select({
 id: abandonedCarts.id,
 name: abandonedCarts.customerName,
 total: abandonedCarts.totalAmountMinor,
 at: abandonedCarts.updatedAt,
 })
 .from(abandonedCarts)
 .where(gt(abandonedCarts.totalAmountMinor, 0))
 .orderBy(desc(abandonedCarts.updatedAt))
 .limit(3),
 ])

 const refundNotices: Draft[] = refunds.map((row) => ({
 id: `refund:${row.id}`,
 kind: "order",
 href: adminRoutes.orderDetail(row.id),
 title: "Refund processed",
 detail: `${formatPrice(row.total, row.currency || currency)} refunded for Order #${row.displayId}.`,
 at: row.at,
 }))
 const shipNotices: Draft[] = waiting.map((row) => ({
 id: `ship:${row.id}`,
 kind: "order",
 href: adminRoutes.orderDetail(row.id),
 title: "Fulfillment needed",
 detail: `Order #${row.displayId} needs a shipping label.`,
 at: row.at,
 }))
 const cartNotices: Draft[] = carts.map((row) => ({
 id: `cart:${row.id}`,
 kind: "order",
 href: adminRoutes.abandonedCarts,
 title: "Abandoned cart",
 detail: `${row.name?.trim() || "Guest customer"} left ${formatPrice(row.total, currency)} in cart.`,
 at: row.at,
 }))
 return [...refundNotices, ...shipNotices, ...cartNotices]
}

/** Stock, refunds, unshipped orders, and abandoned carts. No invented system events. */
export async function loadPanelNotices(permissions: readonly Permission[], currency: string): Promise<PanelNotice[]> {
 const drafts = (
 await Promise.all([
 permissions.includes("products") ? stockNotices() : [],
 permissions.includes("orders") ? orderNotices(currency) : [],
 ])
 ).flat()

 const now = Date.now()
 return drafts
 .sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime())
 .slice(0, 12)
 .map((draft, index) => ({
 id: draft.id,
 kind: draft.kind,
 href: draft.href,
 title: draft.title,
 detail: draft.detail,
 when: ageLabel(draft.at, now),
 fresh: index < 2,
 }))
}
