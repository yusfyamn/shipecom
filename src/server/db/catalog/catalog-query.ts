import { count, ilike, or, type SQL } from "drizzle-orm"
import type { PgColumn, PgTable } from "drizzle-orm/pg-core"
import { getDb } from "@/server/db/drizzle"

export type CatalogQuery = {
 q: string
 status: string
 /** "active" hides archived rows, "archived" shows only them, "all" ignores it. */
 scope: string
 /** Category ids. Empty means every category. */
 categories: string[]
 page: number
 pageSize: number
}

export function paging(query: CatalogQuery) {
 return { limit: query.pageSize, offset: (query.page - 1) * query.pageSize }
}

export function search(columns: (PgColumn | SQL)[], q: string): SQL | undefined {
 const term = q.trim()
 if (!term) return undefined
 const like = `%${term}%`
 return or(...columns.map((column) => ilike(column, like)))
}

export function countWhere(table: PgTable, where: SQL | undefined): Promise<number> {
 const db = getDb()
 return db
 .select({ value: count() })
 .from(table)
 .where(where)
 .then((rows) => rows[0]?.value ?? 0)
}
