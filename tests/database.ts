import { closeDb, getDatabaseUrl, getDb } from "@/server/db/drizzle"

// Direct invocations must never fall back to the development store.
const target = URL.parse(getDatabaseUrl())
if (!target || !/^\/shipecom_test_[a-f0-9]{32}$/.test(target.pathname)
  || !["127.0.0.1", "localhost", "[::1]"].includes(target.hostname) || target.search) {
  throw new Error("Use npm test to provision an isolated PostgreSQL database.")
}

export { closeDb, getDb }
