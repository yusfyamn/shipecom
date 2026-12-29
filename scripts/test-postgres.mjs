import { randomUUID } from "node:crypto"
import { spawn } from "node:child_process"
import postgres from "postgres"
import { drizzle } from "drizzle-orm/postgres-js"
import { migrate } from "drizzle-orm/postgres-js/migrator"

function maintenanceUrl() {
  const target = URL.parse(process.env.TEST_DATABASE_URL ?? "")
  if (!target || !["postgres:", "postgresql:"].includes(target.protocol)
    || !["127.0.0.1", "localhost", "[::1]"].includes(target.hostname)
    || target.pathname !== "/postgres" || target.search || target.hash) {
    throw new Error("Set TEST_DATABASE_URL to a local PostgreSQL /postgres maintenance URL without query parameters. See CONTRIBUTING.md.")
  }
  return target
}

function runTests(url) {
  const child = spawn(process.execPath, [
    "--test-concurrency=1", "--import", "tsx", "--test", "tests/**/*.test.ts",
  ], {
    stdio: "inherit",
    env: { ...process.env, DATABASE_URL: url.href },
  })
  const stop = () => child.kill()
  process.once("SIGINT", stop)
  process.once("SIGTERM", stop)
  return new Promise((resolve, reject) => {
    child.once("error", reject)
    child.once("exit", code => resolve(code ?? 1))
  }).finally(() => {
    process.off("SIGINT", stop)
    process.off("SIGTERM", stop)
  })
}

const url = maintenanceUrl()
const admin = postgres(url.href, { max: 1, connect_timeout: 5 })
const name = "shipecom_test_" + randomUUID().replaceAll("-", "")
try {
  await admin`CREATE DATABASE ${admin(name)} TEMPLATE template0`
  try {
    url.pathname = "/" + name
    const client = postgres(url.href, { max: 1 })
    try {
      await migrate(drizzle(client), { migrationsFolder: "./drizzle" })
    } finally {
      await client.end()
    }
    process.exitCode = await runTests(url)
  } finally {
    await admin`DROP DATABASE ${admin(name)} WITH (FORCE)`
  }
} finally {
  await admin.end()
}
