import { randomBytes } from "node:crypto"
import { mkdtempSync, writeFileSync, rmSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { setTimeout as wait } from "node:timers/promises"
import { execute, platform, SetupError, host } from "../dev-tools.mjs"

export async function startDatabase(mode, port, cleanup) {
  const password = randomBytes(24).toString("hex")
  const url = "postgresql://postgres:" + password + "@" + host + ":" + port + "/postgres"
  if (mode === "docker") {
    const name = "shipecom-dev-" + randomBytes(10).toString("hex")
    await execute("docker", ["run", "--rm", "-d", "--name", name, "-e", "POSTGRES_PASSWORD",
      "-p", host + ":" + port + ":5432", "postgres:16-alpine"], "DOCKER_START",
      { env: { ...process.env, POSTGRES_PASSWORD: password } })
    cleanup.push(() => execute("docker", ["stop", name], "DOCKER_STOP"))
    for (let i = 0; i < 60; i++) {
      try {
        await execute("docker", ["exec", name, "pg_isready", "-h", host, "-U", "postgres"], "DB_WAIT", { stdio: "ignore" })
        return url
      } catch { await wait(500) }
    }
    throw new SetupError("DB_TIMEOUT", "PostgreSQL did not become ready. Check Docker and retry.")
  }
  const binaries = await import("@embedded-postgres/" + platform).catch(() => {
    throw new SetupError("DB_BINARY", "Run npm ci --prefix scripts/local-db --include=optional or start Docker.")
  })
  const dir = mkdtempSync(join(tmpdir(), "shipecom-"))
  const data = join(dir, "db")
  const pass = join(dir, "pass")
  cleanup.push(() => rmSync(dir, { recursive: true, force: true }))
  writeFileSync(pass, password, { mode: 0o600 })
  await execute(binaries.initdb, ["-D", data, "-U", "postgres", "--pwfile=" + pass,
    "-A", "scram-sha-256", "-E", "UTF8", "--locale=C"], "DB_INIT")
  rmSync(pass)
  await execute(binaries.pg_ctl, ["-D", data, "-l", join(dir, "pg.log"),
    "-o", "-h 127.0.0.1 -p " + port + " -c unix_socket_directories=''", "-w", "start"], "DB_START")
  cleanup.push(() => execute(binaries.pg_ctl, ["-D", data, "-m", "fast", "-w", "stop"], "DB_STOP"))
  return url
}
