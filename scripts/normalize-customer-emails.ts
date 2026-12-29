/**
 * Fold shopper addresses to lowercase before the unique index on
 * `lower(customers.email)` is applied. `Ada@` and `ada@` become one person:
 * orders, sessions, and saved addresses move to the row that has a password,
 * otherwise the older row. Safe to run when the table does not exist yet.
 */
import postgres from "postgres"

const url = process.env.DATABASE_URL?.trim() || "postgresql://shipecom:shipecom@127.0.0.1:5433/shipecom"

async function main() {
  const sql = postgres(url, { max: 1 })
  try {
    const [table] = await sql<{ name: string | null }[]>`select to_regclass('public.customers') as name`
    if (!table?.name) return

    await sql.begin(async (tx) => {
      await tx`
        create temp table email_losers on commit drop as
        with ranked as (
          select
            id,
            lower(email) as email_key,
            row_number() over (
              partition by lower(email)
              order by (password_hash is not null) desc, created_at asc, id asc
            ) as n
          from customers
          where email is not null and btrim(email) <> ''
        )
        select loser.id as loser_id, keeper.id as keeper_id
        from ranked loser
        join ranked keeper on keeper.email_key = loser.email_key and keeper.n = 1
        where loser.n > 1
      `
      await tx`
        update orders
        set customer_id = email_losers.keeper_id
        from email_losers
        where orders.customer_id = email_losers.loser_id
      `
      await tx`
        update customer_sessions
        set customer_id = email_losers.keeper_id
        from email_losers
        where customer_sessions.customer_id = email_losers.loser_id
      `
      await tx`
        update customer_addresses
        set customer_id = email_losers.keeper_id
        from email_losers
        where customer_addresses.customer_id = email_losers.loser_id
      `
      await tx`delete from customers where id in (select loser_id from email_losers)`
      await tx`
        update customers
        set email = lower(btrim(email))
        where email is not null and email <> lower(btrim(email))
      `
      await tx`
        update orders
        set customer_email = lower(btrim(customer_email))
        where customer_email <> lower(btrim(customer_email))
      `
      await tx`
        update payment_attempts
        set customer_email = lower(btrim(customer_email))
        where customer_email <> lower(btrim(customer_email))
      `
      await tx`
        update abandoned_carts
        set customer_email = lower(btrim(customer_email))
        where customer_email <> lower(btrim(customer_email))
      `
      await tx`
        update reviews
        set customer_email = lower(btrim(customer_email))
        where customer_email <> lower(btrim(customer_email))
      `
      await tx`
        delete from customer_archives a
        using customer_archives b
        where a.ctid < b.ctid
          and lower(a.aggregate_id) = lower(b.aggregate_id)
          and a.aggregate_id not like 'cust\\_%'
          and a.aggregate_id not like 'guest:%'
      `
      await tx`
        update customer_archives
        set aggregate_id = lower(aggregate_id)
        where aggregate_id not like 'cust\\_%'
          and aggregate_id not like 'guest:%'
          and aggregate_id <> lower(aggregate_id)
      `
    })
  } finally {
    await sql.end()
  }
}

main().catch((error: unknown) => {
  console.error("[shipecom] could not fold customer emails", error)
  process.exit(1)
})
