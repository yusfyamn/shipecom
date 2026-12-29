import { and, asc, count, desc, eq, gte, ilike, inArray, isNotNull, isNull, lt, lte, or, sql, type SQL } from "drizzle-orm"
import { requirePermission } from "@/server/auth/permissions"
import { deliverOrderConfirmation } from "./order-mail"
import { applyStatusEffects, insertManualOrder, planStatusEffects, SETTLED_PAYMENT_STATUSES } from "./order-status"
import { getDb } from "./drizzle"
import { newId } from "./ids"
import { imageForLine, imagesForLines, priceForLine, type LineImages } from "./order-line-images"
import { orderEvents, orderItems, orders } from "./schema"
import type { OrderRecord } from "./types"

function mapRow(
  row: typeof orders.$inferSelect,
  items: (typeof orderItems.$inferSelect)[],
  images?: LineImages,
): OrderRecord {
  return {
    id: row.id,
    displayId: row.displayId,
    customerId: row.customerId,
    customerName: row.customerName,
    customerEmail: row.customerEmail,
    status: row.status,
    paymentStatus: row.paymentStatus,
    currencyCode: row.currencyCode,
    totalAmount: row.totalAmountMinor,
    itemCount: row.itemCount,
    shippingLabel: row.shippingLabel,
    createdAt: row.createdAt,
    updatedAt: row.updatedAt,
    archivedAt: row.archivedAt,
    customerType: row.customerType ?? null,
    items: items.map((i) => ({
      quantity: i.quantity,
      name: i.name ?? undefined,
      price: i.unitAmountMinor ?? (images ? priceForLine(i, images) : undefined),
      sku: i.sku ?? undefined,
      productId: i.productId,
      variantId: i.variantId,
      imageUrl: images ? imageForLine(i, images) : undefined,
    })),
    metadata: row.metadata ?? null,
    trackingNumber: row.trackingNumber,
    cargoCompany: row.cargoCompany,
    hasPendingCancellationRequest: row.hasPendingCancellationRequest,
  }
}

async function loadItemsForOrders(orderIds: string[]) {
  if (!orderIds.length) return new Map<string, (typeof orderItems.$inferSelect)[]>()
  const db = getDb()
  const rows = await db.select().from(orderItems).where(inArray(orderItems.orderId, orderIds))
  const map = new Map<string, (typeof orderItems.$inferSelect)[]>()
  for (const item of rows) {
    const list = map.get(item.orderId) ?? []
    list.push(item)
    map.set(item.orderId, list)
  }
  return map
}

async function present(
  rows: (typeof orders.$inferSelect)[],
  itemMap: Map<string, (typeof orderItems.$inferSelect)[]>,
): Promise<OrderRecord[]> {
  const images = await imagesForLines([...itemMap.values()].flat())
  return rows.map((row) => mapRow(row, itemMap.get(row.id) ?? [], images))
}

async function appendOrderEvent(
  orderId: string,
  type: string,
  payload?: Record<string, unknown> | null,
) {
  const db = getDb()
  await db.insert(orderEvents).values({
    id: newId(`evt_${orderId}_${type}`),
    orderId,
    type,
    payload: payload ?? null,
    actor: "system",
    createdAt: new Date().toISOString(),
  })
}

export type OrdersPageQuery = {
  q: string
  status: string[]
  scope: "active" | "archived" | "all"
  customerType: "all" | "individual" | "corporate"
  amountMinMinor: number | null
  amountMaxMinor: number | null
  dateFrom: string
  dateTo: string
  sortBy: "displayId" | "createdAt" | "customer" | "items" | "status" | "total"
  sortDir: "asc" | "desc"
  page: number
  pageSize: number
  ids?: string[]
}

function ordersWhere(query: OrdersPageQuery): SQL | undefined {
  const parts: SQL[] = [inArray(orders.paymentStatus, SETTLED_PAYMENT_STATUSES)]
  if (query.scope === "active") parts.push(isNull(orders.archivedAt))
  if (query.scope === "archived") parts.push(isNotNull(orders.archivedAt))
  if (query.status.length) parts.push(inArray(orders.status, query.status))
  if (query.customerType !== "all") parts.push(eq(orders.customerType, query.customerType))
  if (query.amountMinMinor != null) parts.push(gte(orders.totalAmountMinor, query.amountMinMinor))
  if (query.amountMaxMinor != null) parts.push(lte(orders.totalAmountMinor, query.amountMaxMinor))
 if (query.dateFrom) parts.push(gte(orders.createdAt, new Date(query.dateFrom).toISOString()))
 if (query.dateTo) {
 // A bare calendar date means that whole UTC day. A full timestamp is the
 // bound itself: the dashboard passes the next midnight and it stays out.
 const bare = query.dateTo.length <= 10
 const end = new Date(bare ? `${query.dateTo.slice(0, 10)}T00:00:00.000Z` : query.dateTo)
 if (bare) end.setUTCDate(end.getUTCDate() + 1)
 parts.push(lt(orders.createdAt, end.toISOString()))
 }
  const q = query.q.trim()
  if (q) {
    const like = `%${q}%`
    parts.push(
      or(
        ilike(orders.customerName, like),
        ilike(orders.customerEmail, like),
        ilike(orders.id, like),
        sql`cast(${orders.displayId} as text) ilike ${like}`,
      )!,
    )
  }
  if (query.ids?.length) parts.push(inArray(orders.id, query.ids))
  return and(...parts)
}

function ordersOrderBy(query: OrdersPageQuery): SQL {
  const dir = query.sortDir === "asc" ? asc : desc
  switch (query.sortBy) {
    case "displayId":
      return dir(orders.displayId)
    case "customer":
      return dir(orders.customerName)
    case "items":
      return dir(orders.itemCount)
    case "status":
      return dir(orders.status)
    case "total":
      return dir(orders.totalAmountMinor)
    default:
      return dir(orders.createdAt)
  }
}

export const ordersStore = {
  async list(): Promise<OrderRecord[]> {
    await requirePermission("orders")
    const db = getDb()
    const rows = await db.select().from(orders).orderBy(desc(orders.createdAt))
    const itemMap = await loadItemsForOrders(rows.map((r) => r.id))
    return present(rows, itemMap)
  },

  /** Filter, sort, and page in Postgres. Items are loaded only for the page. */
  async queryPage(query: OrdersPageQuery): Promise<{ rows: OrderRecord[]; total: number }> {
    await requirePermission("orders")
    const db = getDb()
    const where = ordersWhere(query)
    const [{ value }] = await db.select({ value: count() }).from(orders).where(where)
    const offset = Math.max(0, (query.page - 1) * query.pageSize)
    const page = await db
      .select()
      .from(orders)
      .where(where)
      .orderBy(ordersOrderBy(query))
      .limit(query.pageSize)
      .offset(offset)
    const itemMap = await loadItemsForOrders(page.map((r) => r.id))
    return { rows: await present(page, itemMap), total: Number(value) }
  },

  /** Same filter as the list, no page cut. Used by export. */
  async queryAll(query: Omit<OrdersPageQuery, "page" | "pageSize">): Promise<OrderRecord[]> {
    const { rows } = await this.queryPage({ ...query, page: 1, pageSize: 100_000 })
    return rows
  },

  async countArchived(): Promise<number> {
    await requirePermission("orders")
    const db = getDb()
    const [{ value }] = await db
      .select({ value: count() })
      .from(orders)
      .where(and(isNotNull(orders.archivedAt), inArray(orders.paymentStatus, SETTLED_PAYMENT_STATUSES)))
    return Number(value)
  },

  async summarize(
    query: OrdersPageQuery,
  ): Promise<{ total: number; revenueMinor: number; deliveredCount: number; failedPaymentCount: number }> {
    await requirePermission("orders")
    const db = getDb()
    const where = ordersWhere(query)
    const [row] = await db
      .select({
        total: count(),
        revenueMinor: sql<number>`coalesce(sum(${orders.totalAmountMinor}) filter (where ${orders.paymentStatus} = 'captured'), 0)`,
        deliveredCount: sql<number>`count(*) filter (where ${orders.status} = 'delivered')`,
        failedPaymentCount: sql<number>`count(*) filter (where ${orders.paymentStatus} = 'failed')`,
      })
      .from(orders)
      .where(where)
    return {
      total: Number(row?.total ?? 0),
      revenueMinor: Number(row?.revenueMinor ?? 0),
      deliveredCount: Number(row?.deliveredCount ?? 0),
      failedPaymentCount: Number(row?.failedPaymentCount ?? 0),
    }
  },

  async find(id: string): Promise<OrderRecord | null> {
    await requirePermission("orders")
    const db = getDb()
    const [row] = await db.select().from(orders).where(eq(orders.id, id)).limit(1)
    if (!row) return null
    const itemMap = await loadItemsForOrders([id])
    const [order] = await present([row], itemMap)
    return order ?? null
  },

  async setStatus(
 id: string,
 status: string,
 extras?: { trackingNumber?: string | null; cargoCompany?: string | null; refundReason?: string | null },
 ): Promise<OrderRecord | null> {
 await requirePermission("orders")
 const db = getDb()
 const now = new Date().toISOString()
 const refunding = status === "refunded"
 const refundReason = extras?.refundReason?.trim() || null
 const effects = await planStatusEffects(id, status, now, refundReason)
 // The stock, the redemption, and the order status move in one write. Stock has
 // no guard against being returned twice, so the two must commit or roll back
 // together; a failure leaves the order unchanged and a retry is safe.
 const [row] = await db.transaction(async (tx) => {
 await applyStatusEffects(id, effects, tx)
 return tx
 .update(orders)
 .set({
 status,
 paymentStatus: refunding ? "refunded" : undefined,
 trackingNumber: extras?.trackingNumber ?? undefined,
 cargoCompany: extras?.cargoCompany ?? undefined,
 metadata: effects.metadata,
 updatedAt: now,
 })
 .where(eq(orders.id, id))
 .returning()
 })
 if (!row) return null
 await appendOrderEvent(id, "status_changed", {
 status,
 ...(refunding ? { reason: refundReason } : {}),
 trackingNumber: extras?.trackingNumber,
 cargoCompany: extras?.cargoCompany,
 })
    const itemMap = await loadItemsForOrders([id])
    const [order] = await present([row], itemMap)
    return order ?? null
  },

  async archive(id: string): Promise<OrderRecord | null> {
    await requirePermission("orders")
    const db = getDb()
    const now = new Date().toISOString()
    const [row] = await db
      .update(orders)
      .set({ archivedAt: now, updatedAt: now })
      .where(eq(orders.id, id))
      .returning()
    if (!row) return null
    await appendOrderEvent(id, "archived", null)
    const itemMap = await loadItemsForOrders([id])
    const [order] = await present([row], itemMap)
    return order ?? null
  },

  async bulkArchive(ids: string[]): Promise<number> {
    await requirePermission("orders")
    if (!ids.length) return 0
    const db = getDb()
    const now = new Date().toISOString()
    const updated = await db
      .update(orders)
      .set({ archivedAt: now, updatedAt: now })
      .where(inArray(orders.id, ids))
      .returning({ id: orders.id })
    for (const row of updated) {
      await appendOrderEvent(row.id, "archived", null)
    }
    return updated.length
  },

  async createManual(input: {
    customerName: string
    customerEmail: string
    lines: { variantId: string; quantity: number }[]
  }): Promise<OrderRecord> {
 await requirePermission("orders")
 const { row, items } = await insertManualOrder(input)
 await appendOrderEvent(row.id, "created", null)
 try {
 await deliverOrderConfirmation(row.id)
 } catch {
 // The sale stands. The order page can send the receipt again.
 }
 const [fresh] = await getDb().select().from(orders).where(eq(orders.id, row.id)).limit(1)
 const saved = fresh ?? row
 const [order] = await present([saved], new Map([[saved.id, items]]))
 return order!
  },

  async listEvents(orderId: string) {
    await requirePermission("orders")
    return getDb().select().from(orderEvents)
      .where(eq(orderEvents.orderId, orderId))
      .orderBy(desc(orderEvents.createdAt))
  },
}
