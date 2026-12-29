import { spawn } from "node:child_process"
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { resolve } from "node:path"
import { fileURLToPath } from "node:url"
import { setTimeout as wait } from "node:timers/promises"
import { choosePort, emit, execute, host, json, SetupError } from "./dev-tools.mjs"

async function ready(url, text) {
  try {
    const res = await fetch(url, { signal: AbortSignal.timeout(6000), redirect: "error" })
    return res.ok && (await res.text()).includes(text)
  } catch { return false }
}

export async function serve(ports, env, signal, onReady) {
  signal.throwIfAborted()
  const panel = "http://" + host + ":" + ports.panel
  const storefront = "http://" + host + ":" + ports.theme
  const apps = []
  const state = ".data/dev-session.json"
  const options = { ...env, API_BASE_URL: panel, STOREFRONT_URL: storefront, PUBLIC_SITE_URL: storefront }
  let failure
  function launch(cwd, entry, port, flag) {
    const args = [entry, "dev", flag, host, "--port", String(port)]
    // Astro 7 otherwise detaches automatically when launched by a coding agent.
    if (cwd === "theme") args.push("--ignore-lock")
    const child = spawn(process.execPath, args, {
      cwd, env: options, stdio: json ? "ignore" : "inherit",
    })
    const closed = new Promise(done => child.once("close", done))
    const failed = () => { failure = new SetupError("APP_EXIT", "A dev server exited. Check for a running server in this checkout.") }
    child.on("error", failed)
    child.on("exit", failed)
    apps.push({ child, closed })
  }
  try {
    launch(".", "node_modules/next/dist/bin/next", ports.panel, "--hostname")
    launch("theme", "node_modules/astro/bin/astro.mjs", ports.theme, "--host")
    const deadline = Date.now() + 120000
    while (!signal.aborted && !failure) {
      if (Date.now() > deadline) throw new SetupError("APP_TIMEOUT", "Check panel, API and theme startup logs.")
      const checks = await Promise.all([ready(panel + "/login", "<form"), ready(storefront + "/shop", "data-store-listing"),
        ready(storefront + "/api/store/products?limit=1", '"items"')])
      if (checks.every(Boolean)) break
      await wait(350)
    }
    if (signal.aborted) return
    if (failure) throw failure
    const session = { pid: process.pid, panel, storefront }
    mkdirSync(".data", { recursive: true })
    writeFileSync(state, JSON.stringify(session))
    const urls = "Panel " + panel + " · Storefront " + storefront
    const message = !json && ports.postgres && env.LOCAL_DEMO === "true" && !onReady
      ? [
          "Storefront  " + storefront,
          "Panel       " + panel + "/login",
          "Local demo  admin@shipecom.local / shipecom (until an owner is created)",
          "Edit theme/src/pages/index.astro to change the homepage.",
          "Ctrl+C stops the demo and discards database changes. Source edits stay.",
        ].join("\n")
      : urls
    emit("ready", message, session)
    if (onReady) await onReady(session)
    else while (!signal.aborted && !failure) await wait(250)
    if (failure && !signal.aborted) throw failure
  } finally {
    for (const { child } of apps) child.kill("SIGTERM")
    await Promise.all(apps.map(({ closed }) => closed))
    if (existsSync(state) && JSON.parse(readFileSync(state, "utf8")).pid === process.pid) rmSync(state)
  }
}

// Manual workflow keeps the developer's database and environment.
if (resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const abort = new AbortController()
  for (const signal of ["SIGINT", "SIGTERM"]) process.on(signal, () => abort.abort())
  if (!existsSync("theme/node_modules")) await execute("npm", ["ci"], "THEME_INSTALL", { cwd: "theme" })
  const used = new Set()
  const panel = await choosePort(process.env.PANEL_PORT ?? 3000, used)
  const theme = await choosePort(process.env.THEME_PORT ?? 4322, used)
  await serve({ panel, theme }, process.env, abort.signal)
}
