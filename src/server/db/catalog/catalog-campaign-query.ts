import { and, desc, eq, gt, isNull, lte, or, sql } from "drizzle-orm"
import { getDb } from "@/server/db/drizzle"
import { countWhere, paging, search, type CatalogQuery } from "@/server/db/catalog/catalog-query"
import { campaignState } from "@/server/db/catalog/catalog-campaign-state"
import { campaigns } from "@/server/db/schema"

/** A campaign runs unless it was turned off. Dates decide the rest. */
const running = sql`${campaigns.status} <> 'disabled'`

/** Status follows the date window, except "disabled" which is stored. */
function statusWhere(status: string, now: string) {
 if (status === "disabled") return eq(campaigns.status, "disabled")
 if (status === "scheduled") return and(running, gt(campaigns.startsAt, now))
 if (status === "expired") return and(running, lte(campaigns.endsAt, now))
 if (status === "active") {
 return and(
 running,
 or(isNull(campaigns.startsAt), lte(campaigns.startsAt, now)),
 or(isNull(campaigns.endsAt), gt(campaigns.endsAt, now)),
 )
 }
 return undefined
}

export async function queryCampaigns(query: CatalogQuery) {
 const db = getDb()
 const now = new Date().toISOString()
 const where = and(statusWhere(query.status, now), search([campaigns.code, campaigns.name], query.q))
 const [found, value] = await Promise.all([
 db
 .select()
 .from(campaigns)
 .where(where)
 .orderBy(desc(campaigns.createdAt))
 .limit(paging(query).limit)
 .offset(paging(query).offset),
 countWhere(campaigns, where),
 ])
 const stamp = Date.now()
 const rows = found.map((row) => ({ ...row, state: campaignState(row, stamp) }))
 return { rows, total: value }
}

/** Counts for the campaign list header. Status follows the date window. */
export async function campaignStats() {
 const db = getDb()
 const now = new Date().toISOString()
 const [row] = await db
 .select({
 total: sql<number>`count(*)::int`,
 active: sql<number>`count(*) filter (where ${running} and (${campaigns.startsAt} is null or ${campaigns.startsAt} <= ${now}) and (${campaigns.endsAt} is null or ${campaigns.endsAt} > ${now}))::int`,
 scheduled: sql<number>`count(*) filter (where ${running} and ${campaigns.startsAt} > ${now})::int`,
 expired: sql<number>`count(*) filter (where ${running} and ${campaigns.endsAt} <= ${now})::int`,
 })
 .from(campaigns)
 return row ?? { total: 0, active: 0, scheduled: 0, expired: 0 }
}
