import { drizzle } from "drizzle-orm/postgres-js"
import postgres from "postgres"
import * as schema from "./schema"

const DEFAULT_URL = "postgresql://shipecom:shipecom@127.0.0.1:5433/shipecom"

const globalForDb = globalThis as typeof globalThis & {
  __shipecomPg?: ReturnType<typeof postgres>
}

export function getDatabaseUrl(): string {
  return process.env.DATABASE_URL?.trim() || DEFAULT_URL
}

export function getDb() {
  if (!globalForDb.__shipecomPg) {
    const max = process.env.NODE_ENV === "production" ? 10 : 3
    globalForDb.__shipecomPg = postgres(getDatabaseUrl(), { max, idle_timeout: 20 })
  }
  return drizzle(globalForDb.__shipecomPg, { schema })
}

/** Close the pool at the end of one-shot commands, without waiting for idle timeout. */
export async function closeDb() {
  const pool = globalForDb.__shipecomPg
  globalForDb.__shipecomPg = undefined
  await pool?.end()
}

