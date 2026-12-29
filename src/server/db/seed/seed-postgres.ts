import { sql } from "drizzle-orm"
import { isSettledPayment } from "@/server/db/order-status"
import { buildDemoOrderRows } from "@/server/db/seed/demo-data"
import { getDb } from "@/server/db/drizzle"
import { seedCatalog } from "@/server/db/seed/seed-catalog"
import {
  customers,
  orderEvents,
  orderItems,
  orders,
  paymentAttempts,
} from "@/server/db/schema"

function customerIdForEmail(email: string): string | null {
  const e = email.trim().toLowerCase()
  if (!e) return null
  return `cust_${e.replace(/[^a-z0-9]+/g, "_")}`
}

function splitName(full: string): { firstName: string | null; lastName: string | null } {
  const trimmed = full.trim()
  if (!trimmed || trimmed === "Guest customer") return { firstName: null, lastName: null }
  const space = trimmed.indexOf(" ")
  if (space === -1) return { firstName: trimmed, lastName: null }
  return {
    firstName: trimmed.slice(0, space),
    lastName: trimmed.slice(space + 1).trim() || null,
  }
}

export async function seedPostgres() {
  const seeded = await getDb().transaction(async (tx) => {
    // Serializes two quickstarts and keeps a failed seed from leaving partial demo data.
    await tx.execute(sql`select pg_advisory_xact_lock(194731, 1)`)
    const [existing] = await tx.execute<{ populated: boolean }>(sql`
      select exists (select 1 from products)
        or exists (select 1 from orders)
        or exists (select 1 from customers)
        or exists (select 1 from customer_archives)
        or exists (select 1 from payment_attempts)
        or exists (select 1 from categories)
        or exists (select 1 from collections)
        or exists (select 1 from campaigns)
        or exists (select 1 from reviews)
        or exists (select 1 from abandoned_carts) as populated
    `)
    if (existing.populated) return false
    await insertDemo(tx)
    return true
  })
  if (!seeded) console.log("Demo seed skipped: the store already has data.")
}

async function insertDemo(db: Parameters<typeof seedCatalog>[0] & Pick<ReturnType<typeof getDb>, "execute">) {
  const rows = buildDemoOrderRows()
  await seedCatalog(db)
  const customerByEmail = new Map<string, typeof customers.$inferInsert>()

  for (const row of rows) {
    const email = row.customerEmail.trim().toLowerCase()
    if (!email) continue
    if (customerByEmail.has(email)) continue
 const { firstName, lastName } = splitName(row.customerName)
 const customer = row.customer ?? {}
 const id = customerIdForEmail(email)!
 customerByEmail.set(email, {
 id,
 email,
 firstName,
 lastName,
 phone: customer.phone ?? null,
 hasPassword: Boolean(customer.hasPassword),
 marketingOptIn: Boolean(customer.marketingOptIn),
 createdAt: row.createdAt,
 updatedAt: row.updatedAt ?? row.createdAt,
 })
  }

  if (customerByEmail.size) {
    await db.insert(customers).values([...customerByEmail.values()])
  }

  for (const row of rows) {
    const email = row.customerEmail.trim().toLowerCase()
    const customerId = email ? customerIdForEmail(email) : null

    await db.insert(orders).values({
      id: row.id,
      displayId: row.displayId,
      customerId,
      customerName: row.customerName,
      customerEmail: email,
      customerType: row.customerType ?? null,
      status: row.status,
      paymentStatus: row.paymentStatus,
      currencyCode: row.currencyCode,
      totalAmountMinor: row.totalAmount,
      itemCount: row.itemCount,
      shippingLabel: row.shippingLabel,
      trackingNumber: row.trackingNumber,
      cargoCompany: row.cargoCompany,
      archivedAt: row.archivedAt,
 hasPendingCancellationRequest: row.hasPendingCancellationRequest ?? false,
 createdAt: row.createdAt,
      updatedAt: row.updatedAt ?? row.createdAt,
    })

 await db.insert(orderEvents).values({
      id: `evt_${row.id}_created`,
      orderId: row.id,
      type: "created",
      payload: null,
      actor: "seed",
      createdAt: row.createdAt,
    })

    if (row.archivedAt) {
      await db.insert(orderEvents).values({
        id: `evt_${row.id}_archived`,
        orderId: row.id,
        type: "archived",
        payload: null,
        actor: "seed",
        createdAt: row.archivedAt,
      })
    }

    if (!isSettledPayment(row.paymentStatus)) {
      await db.insert(paymentAttempts).values({
        id: `pay_${row.id}`,
        orderId: row.id,
        customerName: row.customerName,
        customerEmail: email,
        paymentStatus: row.paymentStatus,
        totalAmountMinor: row.totalAmount,
        currencyCode: row.currencyCode,
        provider: "demo",
        externalId: null,
        failureReason: row.paymentStatus === "failed" ? "Demo decline" : null,
        createdAt: row.createdAt,
      })
    }
  }

 // Demo rows pick their own numbers, so the counter has to move past the highest
 // one or the next real order would collide with them.
 const [{ maxDisplay }] = await db
 .select({ maxDisplay: sql<number>`coalesce(max(${orders.displayId}), 1000)` })
 .from(orders)
 await db.execute(sql`select setval('order_display_seq', greatest(${Number(maxDisplay)}, (select last_value from order_display_seq)))`)

 // Order lines reference the products inserted above.
 const lines = rows.flatMap((row) =>
 (row.items ?? []).map((item, i) => ({
 id: `${row.id}_item_${i}`,
 orderId: row.id,
 productId: item.productId ?? null,
 name: item.name ?? null,
 sku: item.sku ?? null,
 quantity: item.quantity ?? 1,
 unitAmountMinor: item.price ?? null,
 })),
 )
 if (lines.length) await db.insert(orderItems).values(lines)
 console.log(`${rows.length} demo orders seeded to Postgres (${customerByEmail.size} customers)`)
}
