import { closeDb } from "@/server/db/drizzle"
import { seedPostgres } from "@/server/db/seed/seed-postgres"

seedPostgres().finally(closeDb).catch((err) => {
  console.error(err)
  process.exitCode = 1
})
