import { count, desc, eq, ilike, inArray, or, sql, type SQL } from "drizzle-orm"
import { requirePermission } from "@/server/auth/permissions"
import { getDb } from "./drizzle"
import { orders, paymentAttempts } from "./schema"

export type PaymentAttemptRow = {
  id: string
  orderId: string | null
  displayId: number
 customerName: string
 customerEmail: string
 paymentStatus: string
 /** The order's own status, so the list can tell a reserved order from a finished one. */
 orderStatus: string | null
 totalAmount: number
 currencyCode: string
 createdAt: string
}

export type PaymentsPageQuery = {
  q: string
  page: number
  pageSize: number
}

function paymentsWhere(q: string): SQL | undefined {
  const term = q.trim()
  if (!term) return undefined
  const like = `%${term}%`
  return or(
    ilike(paymentAttempts.customerName, like),
    ilike(paymentAttempts.customerEmail, like),
    ilike(paymentAttempts.id, like),
    ilike(paymentAttempts.orderId, like),
    sql`cast(${orders.displayId} as text) ilike ${like}`,
  )
}

async function withDisplayIds(rows: (typeof paymentAttempts.$inferSelect)[]): Promise<PaymentAttemptRow[]> {
 const orderIds = [...new Set(rows.map((r) => r.orderId).filter((id): id is string => Boolean(id)))]
 const orderById = new Map<string, { displayId: number; status: string }>()
 if (orderIds.length) {
 const db = getDb()
 const orderRows = await db
 .select({ id: orders.id, displayId: orders.displayId, status: orders.status })
 .from(orders)
 .where(inArray(orders.id, orderIds))
 for (const o of orderRows) orderById.set(o.id, { displayId: o.displayId, status: o.status })
 }
 return rows.map((row) => ({
 id: row.id,
 orderId: row.orderId,
 displayId: row.orderId ? (orderById.get(row.orderId)?.displayId ?? 0) : 0,
 orderStatus: row.orderId ? (orderById.get(row.orderId)?.status ?? null) : null,
 customerName: row.customerName,
 customerEmail: row.customerEmail,
 paymentStatus: row.paymentStatus,
 totalAmount: row.totalAmountMinor,
 currencyCode: row.currencyCode,
 createdAt: row.createdAt,
  }))
}

export const paymentsStore = {
 /** Search and page in Postgres. Display ids are resolved only for the page. */
  async queryPage(query: PaymentsPageQuery): Promise<{ rows: PaymentAttemptRow[]; total: number }> {
    await requirePermission("operations")
    const db = getDb()
    const where = paymentsWhere(query.q)
    const [{ value }] = await db
      .select({ value: count() })
      .from(paymentAttempts)
      .leftJoin(orders, eq(orders.id, paymentAttempts.orderId))
      .where(where)
    const offset = Math.max(0, (query.page - 1) * query.pageSize)
    const page = await db
      .select({ attempt: paymentAttempts })
      .from(paymentAttempts)
      .leftJoin(orders, eq(orders.id, paymentAttempts.orderId))
      .where(where)
      .orderBy(desc(paymentAttempts.createdAt))
      .limit(query.pageSize)
      .offset(offset)
    return { rows: await withDisplayIds(page.map((r) => r.attempt)), total: Number(value) }
  },
}
