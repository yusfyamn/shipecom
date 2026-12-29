#!/usr/bin/env node
import { realpathSync, mkdirSync, readFileSync, writeFileSync, rmSync } from "node:fs"
import { dirname, basename, resolve, sep } from "node:path"
import { spawn } from "node:child_process"
import { fileURLToPath } from "node:url"

function fail(code, message) {
  throw Object.assign(new Error(message), { code })
}

export async function create(brand, load, args) {
  const json = args.includes("--json")
  const emit = (event, message, extra = {}) => console.log(json ? JSON.stringify({ event, message, ...extra }) : message)
  try {
    const usage = brand.command + " [create] [directory=my-store] [--no-start] [--json]"
    if (args.includes("--help") || args.includes("-h")) return emit("help", usage)
    const paths = args.filter(arg => !["--no-start", "--json", "--yes"].includes(arg))
    if (!paths.length) paths.push("my-store")
    if (paths[0] === "create") paths.shift()
    if (paths.length !== 1 || !paths[0] || paths[0].startsWith("-")) fail("USAGE", usage)
    const target = resolve(paths[0])
    if (target === process.cwd()) fail("TARGET_EXISTS", "Choose a new directory.")
    const name = basename(target)
    if (!/^[a-z0-9][a-z0-9_-]{0,99}$/.test(name) || name === "node_modules")
      fail("INVALID_NAME", "Use a lowercase folder name with letters, numbers, hyphens or underscores.")
    const entries = load()
    try { mkdirSync(target) } catch (err) {
      if (err.code === "EEXIST") fail("TARGET_EXISTS", "Choose a new directory. Existing paths are never overwritten.")
      if (err.code === "ENOENT") fail("PARENT_MISSING", "Choose a directory inside an existing folder.")
      throw err
    }
    try {
      for (const [path, content, executable] of entries) {
        const destination = resolve(target, path)
        if (!destination.startsWith(target + sep)) fail("INVALID_TEMPLATE", "Unexpected template path.")
        let bytes = Buffer.from(content, "base64")
        if (path === "package.json" || path === "package-lock.json") {
          const pkg = JSON.parse(bytes)
          pkg.name = name
          if (pkg.packages) pkg.packages[""].name = name
          bytes = Buffer.from(JSON.stringify(pkg, null, 2) + "\n")
        }
        mkdirSync(dirname(destination), { recursive: true })
        writeFileSync(destination, bytes, { flag: "wx", mode: executable ? 0o755 : 0o644 })
      }
    } catch (err) {
      rmSync(target, { recursive: true, force: true })
      throw err
    }
    emit("created", brand.displayName + " project created at " + target +
      (args.includes("--no-start") ? "\nRun npm run dev:agent in that folder to start a fresh demo." : ""),
      { directory: target, name, next: "npm run dev:agent" })
    if (args.includes("--no-start")) return
    if (!json) console.log("Starting a disposable demo. Ctrl+C discards demo data and keeps source edits.")
    const child = spawn(process.execPath, ["scripts/workspace.mjs", "dev", ...(json ? ["--json"] : [])],
      { cwd: target, stdio: "inherit" })
    const stop = () => child.kill("SIGTERM")
    process.on("SIGTERM", stop)
    process.on("SIGINT", stop)
    try {
      process.exitCode = await new Promise((done, reject) => {
        child.once("error", reject)
        child.once("exit", code => done(code ?? 1))
      })
    } finally {
      process.off("SIGTERM", stop)
      process.off("SIGINT", stop)
    }
  } catch (err) {
    emit("error", err.message, { code: err.code ?? "CREATE_FAILED" })
    process.exitCode = 1
  }
}

if (realpathSync(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const read = file => JSON.parse(readFileSync(new URL(file, import.meta.url), "utf8"))
  await create(read("brand.json"), () => read("template.json"), process.argv.slice(2))
}
