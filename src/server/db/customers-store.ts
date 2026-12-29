import { sql } from "drizzle-orm"
import { eq } from "drizzle-orm"
import { requirePermission } from "@/server/auth/permissions"
import { getDb } from "./drizzle"
import { customers } from "./schema"

/** The list cut the panel asks for. The store does not know about URL params or page size. */
export type CustomersListQuery = {
 q: string
 scope: "active" | "archived"
 segment: "all" | "registered" | "guest"
 dateFrom: string
 dateTo: string
 minOrders: string
 page: number
 pageSize: number
}

export type CustomerListRecord = {
 id: string
 email: string
 firstName: string | null
 lastName: string | null
 phone: string | null
 hasPassword: boolean
 isCheckoutLead?: boolean
 marketingOptIn: boolean
 ordersCount: number
 totalSpent: number
 currencyCode: string | null
 createdAt: string
 updatedAt: string
}

export type CustomerOrderSnippet = {
  id: string
  display_id: number
  status: string
  payment_status: string
  total_amount_minor: number
  currency_code: string
  tracking_number: string | null
  cargo_company: string | null
  created_at: string
  updated_at: string
}

type CustomerSqlRow = {
  id: string
  email: string
  first_name: string | null
  last_name: string | null
  phone: string | null
 has_password: boolean
  is_checkout_lead: boolean
 marketing_opt_in: boolean
 orders_count: number
 total_spent: number
 currency_code: string | null
 created_at: string
  updated_at: string
}

/**
 * One row per customer, plus email and guest:* rows that have orders but no customer record.
 * Spend counts only non-archived orders whose payment is captured, paid, or refunded.
 */
const CUSTOMERS_SOURCE = sql`
  select
    coalesce(c.id, case when coalesce(min(o.customer_email), '') <> '' then lower(min(o.customer_email)) else min('guest:' || o.id) end) as id,
    coalesce(nullif(c.email, ''), nullif(lower(min(o.customer_email)), ''), '—') as email,
    c.first_name,
    c.last_name,
    c.phone,
 coalesce(c.has_password, false) as has_password,
    (coalesce(c.email, min(o.customer_email), '') = '') as is_checkout_lead,
    coalesce(c.marketing_opt_in, false) as marketing_opt_in,
    (c.archived_at is not null or ca.aggregate_id is not null) as is_archived,
    count(o.id) filter (
      where o.archived_at is null and o.payment_status in ('captured', 'paid', 'refunded')
    )::int as orders_count,
 coalesce(sum(o.total_amount_minor) filter (
 where o.archived_at is null and o.payment_status in ('captured', 'paid', 'refunded')
 ), 0)::int as total_spent,
 -- The currency the customer was last charged in, so spend is labelled correctly
 -- even after the store switches currency.
 max(o.currency_code) filter (
 where o.archived_at is null and o.payment_status in ('captured', 'paid', 'refunded')
 ) as currency_code,
    min(coalesce(c.created_at, o.created_at)) as created_at,
    max(coalesce(o.updated_at, c.updated_at)) as updated_at
  from customers c
  full join orders o on o.customer_id = c.id
  left join customer_archives ca
    on ca.aggregate_id = coalesce(c.id, case when coalesce(o.customer_email, '') <> '' then lower(o.customer_email) else 'guest:' || o.id end)
  group by c.id, lower(o.customer_email), ca.aggregate_id
`

/** A bare `YYYY-MM-DD` is a local day; a full timestamp is taken as-is. */
function dayRange(value: string, end: boolean): string | null {
 if (!value) return null
 const date = /^\d{4}-\d{2}-\d{2}$/.test(value) ? new Date(`${value}T00:00:00`) : new Date(value)
 if (Number.isNaN(date.getTime())) return null
 if (end) date.setTime(date.getTime() + 86_400_000)
 return date.toISOString()
}

function customersFilterSql(filters: CustomersListQuery) {
 const q = filters.q.trim().toLowerCase()
 const minOrders = parseInt(filters.minOrders.trim(), 10)
 const scopeArchived = filters.scope === "archived"
 const segment = filters.segment
 const from = dayRange(filters.dateFrom, false)
 const to = dayRange(filters.dateTo, true)
  const min = Number.isFinite(minOrders) ? minOrders : 0
  return sql`
    where (${q} = '' or lower(email || ' ' || coalesce(first_name, '') || ' ' || coalesce(last_name, '') || ' ' || coalesce(phone, '') || ' ' || id) like ${"%" + q + "%"})
      and (${from}::timestamptz is null or created_at >= ${from}::timestamptz)
      and (${to}::timestamptz is null or created_at < ${to}::timestamptz)
      and (${min} = 0 or orders_count >= ${min})
      and is_archived = ${scopeArchived}
      and (${segment} = 'all'
        or (${segment} = 'guest' and is_checkout_lead)
 or (${segment} = 'registered' and not is_checkout_lead))
  `
}

function toListRow(row: CustomerSqlRow): CustomerListRecord {
  return {
    id: row.id,
    email: row.email,
    firstName: row.first_name,
    lastName: row.last_name,
    phone: row.phone,
 hasPassword: row.has_password,
    isCheckoutLead: row.is_checkout_lead,
    marketingOptIn: row.marketing_opt_in,
 ordersCount: Number(row.orders_count),
 totalSpent: Number(row.total_spent),
 currencyCode: row.currency_code,
 createdAt: new Date(row.created_at).toISOString(),
    updatedAt: new Date(row.updated_at).toISOString(),
  }
}

export const customersStore = {
 async queryPage(
 filters: CustomersListQuery,
 ): Promise<{ rows: CustomerListRecord[]; total: number }> {
 await requirePermission("customers")
 const db = getDb()
 const offset = Math.max(0, (filters.page - 1) * filters.pageSize)
 const [page, counted] = await Promise.all([
 db.execute(sql`
 select * from (${CUSTOMERS_SOURCE}) src
 ${customersFilterSql(filters)}
 order by created_at desc
 limit ${filters.pageSize} offset ${offset}
 `),
 db.execute(sql`
 select count(*)::int as total from (${CUSTOMERS_SOURCE}) src
 ${customersFilterSql(filters)}
 `),
 ])
 const total = Number((counted as unknown as { total: number }[])[0]?.total ?? 0)
 return {
 rows: (page as unknown as CustomerSqlRow[]).map(toListRow),
 total,
 }
 },

 /** Orders are never hard-deleted, and neither are customers. Sets `archived_at`. */
  /** One customer, or one email/guest key, plus that row's orders. Never the whole table. */
  async findAggregate(id: string): Promise<{ row: CustomerListRecord; orders: CustomerOrderSnippet[] } | null> {
    await requirePermission("customers")
    const db = getDb()
    const found = await db.execute(sql`
      select * from (${CUSTOMERS_SOURCE}) src where id = ${id} limit 1
    `)
    const row = (found as unknown as CustomerSqlRow[])[0]
    if (!row) return null
    const orderRows = await db.execute(sql`
      select id, display_id, status, payment_status, total_amount_minor, currency_code,
             tracking_number, cargo_company, created_at, updated_at
      from orders
      where archived_at is null
        and payment_status in ('captured', 'paid', 'refunded')
        and (
          customer_id = ${id}
          or (customer_email <> '' and lower(customer_email) = ${id})
          or ('guest:' || id) = ${id}
        )
      order by created_at desc
    `)
    return {
      row: toListRow(row),
      orders: orderRows as unknown as CustomerOrderSnippet[],
    }
  },

  async archiveById(id: string, at: string) {
 await requirePermission("customers")
 const db = getDb()
 const updated = await db
 .update(customers)
 .set({ archivedAt: at, updatedAt: at })
 .where(eq(customers.id, id))
 .returning({ id: customers.id })
 return updated.length
 },
}
