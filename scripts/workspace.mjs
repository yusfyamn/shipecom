import { randomBytes } from "node:crypto"
import { fileURLToPath } from "node:url"
import { claimCheckout, inspect, execute, emit, install, SetupError } from "./dev-tools.mjs"
import { startDatabase } from "./local-db/start.mjs"
import { serve } from "./dev-all.mjs"

process.chdir(fileURLToPath(new URL("../", import.meta.url)))
const cleanup = []
const abort = new AbortController()
for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => abort.abort())

async function main() {
  const command = process.argv[2]
  if (!["doctor", "dev", "e2e"].includes(command)) throw new SetupError("USAGE", "Use doctor, dev or e2e with optional --json.")
  const report = await inspect()
  const ok = report.errors.length === 0
  emit("doctor", ok ? "Ready for local development (" + report.database + "). Ports: " +
    JSON.stringify(report.ports) : report.errors.map(e => e.fix).join("\n"), { ok, ...report })
  if (!ok) { process.exitCode = 1; return }
  if (command === "doctor") return
  cleanup.push(claimCheckout())
  for (const cwd of report.packages) {
    abort.signal.throwIfAborted()
    await install(cwd)
  }
  abort.signal.throwIfAborted()
  emit("database", "Preparing disposable PostgreSQL.")
  const env = { ...process.env,
    LOCAL_DEMO: "true",
    DATABASE_URL: await startDatabase(report.database, report.ports.postgres, cleanup),
    ADMIN_SESSION_SECRET: randomBytes(32).toString("hex"),
    STRIPE_SECRET_KEY: "", STRIPE_WEBHOOK_SECRET: "", RESEND_API_KEY: "", S3_ACCESS_KEY_ID: "", S3_SECRET_ACCESS_KEY: "",
  }
  for (const task of ["db:migrate", "db:seed"]) {
    abort.signal.throwIfAborted()
    await execute("npm", ["run", task], task === "db:seed" ? "SEED_FAILED" : "MIGRATE_FAILED", { env })
  }
  const testing = command === "e2e"
  if (testing) {
    env.STRIPE_SECRET_KEY = "sk_test_local_only"
    env.STRIPE_WEBHOOK_SECRET = randomBytes(32).toString("hex")
    env.PAYMENT_SKIP_SESSION = "1"
  }
  await serve(report.ports, env, abort.signal, testing ? async session => {
    await execute(process.execPath, ["--import", "tsx", "scripts/e2e/run.mjs"], "E2E_FAILED", {
      env: { ...env, E2E_PANEL: session.panel, E2E_STORE: session.storefront },
      signal: abort.signal,
    })
    emit("passed", "Storefront, payment and refund checks passed.")
  } : undefined)
}

try {
  await main()
} catch (error) {
  if (!abort.signal.aborted) {
    emit("error", error instanceof SetupError ? error.message : "Setup failed. Check local permissions and ports.",
      { code: error instanceof SetupError ? error.code : "SETUP_FAILED" })
    process.exitCode = 1
  }
} finally {
  while (cleanup.length) {
    try { await cleanup.pop()() } catch {
      emit("error", "Could not stop the local database. Check its process.", { code: "CLEANUP_FAILED" })
      process.exitCode = 1
      break
    }
  }
  if (["dev", "e2e"].includes(process.argv[2])) emit("stopped", "Session ended.")
}
