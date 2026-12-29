import { spawn, spawnSync } from "node:child_process"
import { mkdirSync, rmSync, existsSync, readFileSync, writeFileSync } from "node:fs"
import { createHash } from "node:crypto"
import { createServer } from "node:net"

export const host = "127.0.0.1"
export const platform = process.platform + "-" + process.arch
export const json = process.argv.includes("--json")
export const emit = (event, message, fields = {}) =>
  console.log(json ? JSON.stringify({ event, ...fields, message }) : message)

export class SetupError extends Error {
  constructor(code, message) {
    super(message)
    this.code = code
  }
}

export function checkVersion(version, minimum) {
  const parts = version.split(".").map(Number)
  for (const [i, n] of minimum.split(".").map(Number).entries()) {
    if (parts[i] !== n) return parts[i] > n
  }
  return true
}

function probe(command, args) {
  const result = spawnSync(command, args, { timeout: 4000, encoding: "utf8" })
  return result.status === 0 ? result.stdout.trim() : null
}

export async function choosePort(value, used = new Set()) {
  const port = Number(value)
  if (!Number.isInteger(port) || port < 1 || port > 65535)
    throw new SetupError("INVALID_PORT", "Choose a port between 1 and 65535.")
  for (let i = 0; i < 10; i++) {
    const candidate = await new Promise((resolve, reject) => {
      const server = createServer()
      server.once("error", error => error.code === "EADDRINUSE" ? resolve(null) : reject(error))
      server.listen(i ? 0 : port, host, () => {
        const selected = server.address().port
        server.close(() => resolve(selected))
      })
    })
    if (candidate && !used.has(candidate)) {
      used.add(candidate)
      return candidate
    }
  }
  throw new SetupError("PORT_BUSY", "Free a loopback port and retry.")
}

const lock = ".data/agent-dev.lock"

function active(path) {
  try {
    const { pid } = JSON.parse(readFileSync(path, "utf8"))
    if (!Number.isSafeInteger(pid) || pid <= 0) return true
    process.kill(pid, 0)
    return true
  } catch (error) {
    return !["ENOENT", "ESRCH"].includes(error.code)
  }
}

// npm ci replaces node_modules. Never run it underneath another live dev server.
export function claimCheckout() {
  mkdirSync(".data", { recursive: true })
  if (existsSync(lock) && !active(lock)) rmSync(lock, { force: true })
  try {
    writeFileSync(lock, JSON.stringify({ pid: process.pid }), { flag: "wx" })
  } catch {
    throw new SetupError("CHECKOUT_BUSY", "Use a separate writable checkout or stop its dev session.")
  }
  return () => rmSync(lock, { force: true })
}

export async function inspect() {
  const npm = probe("npm", ["--version"])
  const docker = Boolean(probe("docker", ["info", "--format", "{{.ServerVersion}}"]))
  const native = process.getuid?.() !== 0 && ["linux", "darwin"].includes(process.platform)
    && ["x64", "arm64"].includes(process.arch)
  const database = docker ? "docker" : native ? "embedded" : null
  const errors = []
  if ([lock, ".next/dev/lock", "theme/.astro/dev.json"].some(active)) {
    errors.push(["CHECKOUT_BUSY", "Stop the dev server in this checkout or use another checkout."])
  }
  if (!checkVersion(process.versions.node, "22.23.4")) errors.push(["NODE_VERSION", "Install Node 22.23.4 or later."])
  if (!npm || !checkVersion(npm, "9.6.5")) errors.push(["NPM_VERSION", "Install npm 9.6.5 or later."])
  if (!database) errors.push(["DATABASE_UNAVAILABLE", "Start Docker or run as a non-root user on supported macOS/Linux."])
  const packages = database === "embedded" ? [".", "theme", "scripts/local-db"] : [".", "theme"]
  for (const path of packages) {
    if (!existsSync(path + "/package-lock.json")) errors.push(["LOCK_MISSING", "Restore " + path + "/package-lock.json"])
  }
  const used = new Set()
  const ports = {}
  for (const [key, preferred] of Object.entries({
    panel: process.env.PANEL_PORT ?? 3000, theme: process.env.THEME_PORT ?? 4322,
    postgres: process.env.POSTGRES_PORT ?? 5433,
  })) {
    try {
      ports[key] = await choosePort(preferred, used)
    } catch (error) {
      errors.push([error.code || "PORT_CHECK", "Check " + key + " port and loopback permissions."])
    }
  }
  return { node: process.versions.node, npm, docker, database, ports, packages,
    envFile: existsSync(".env"), errors: errors.map(([code, fix]) => ({ code, fix })) }
}

export function execute(command, args, code, options = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { stdio: json ? "ignore" : "inherit", ...options })
    const fail = () => reject(new SetupError(code, code + " failed. Check prerequisites and retry without --json for logs."))
    child.once("error", fail)
    child.once("exit", status => status === 0 ? resolve() : fail())
  })
}

export async function install(cwd) {
  const stamp = cwd + "/node_modules/.shipecom-install"
  const hash = createHash("sha256").update(process.versions.node).update(platform)
  for (const file of ["package.json", "package-lock.json"]) hash.update(readFileSync(cwd + "/" + file))
  const digest = hash.digest("hex")
  if (existsSync(stamp) && readFileSync(stamp, "utf8") === digest) return
  emit("install", "Installing locked dependencies in " + cwd, { cwd })
  await execute("npm", ["ci", "--include=dev", "--include=optional", "--no-audit", "--no-fund"], "INSTALL_FAILED", { cwd })
  writeFileSync(stamp, digest)
}
