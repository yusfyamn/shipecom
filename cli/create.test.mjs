import test from "node:test"
import assert from "node:assert/strict"
import { spawnSync } from "node:child_process"
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { build, template, brand } from "./build.mjs"

function workspace(t) {
  const cwd = mkdtempSync(join(tmpdir(), "creator-test-"))
  t.after(() => rmSync(cwd, { recursive: true, force: true }))
  return cwd
}
function read(path) { return JSON.parse(readFileSync(path, "utf8")) }

test("the source bundle excludes local state and includes both app lockfiles", () => {
  const paths = template().map(([path]) => path)
  for (const key of [".env.example", ".gitignore", "package-lock.json", "theme/package-lock.json",
    "theme/public/favicon.svg", "scripts/local-db/package-lock.json", "AGENTS.md", "scripts/workspace.mjs"]) {
    assert.ok(paths.includes(key), key)
  }
  assert.deepEqual(paths.filter(p => p.includes(".env")), [".env.example"])
  assert.ok(!paths.some(p => /(^|\/)(node_modules|\.data|dist|\.next|\.git|\.astro|cli)\/|scripts-tmp-|\.log$/.test(p)))
})

test("the packed creator runs offline under a new name and protects existing paths", t => {
  const cwd = workspace(t)
  const dir = join(cwd, "package")
  const alternate = { command: "trial-creator", displayName: "Trial Creator" }
  build(dir, alternate)
  const manifest = read(join(dir, "package.json"))
  assert.equal(manifest.private, true)
  assert.equal(manifest.name, alternate.command)
  assert.deepEqual(manifest.bin, { "trial-creator": "create.mjs" })
  const env = { ...process.env, npm_config_cache: join(cwd, "cache"), npm_config_offline: "true",
    npm_config_audit: "false", npm_config_fund: "false" }
  const run = (command, args, where = cwd) =>
    spawnSync(command, args, { cwd: where, env, encoding: "utf8", timeout: 30000 })
  const pack = run("npm", ["pack", "--ignore-scripts", "--silent"], dir)
  assert.equal(pack.status, 0, pack.stderr)
  const archive = join(dir, pack.stdout.trim())
  const result = run("npx", ["--offline", "--yes", "--package", archive, alternate.command,
    "create", "coffee-store", "--no-start", "--json"])
  assert.equal(result.status, 0, result.stderr + result.stdout)
  assert.equal(JSON.parse(result.stdout).event, "created")
  const store = join(cwd, "coffee-store")
  assert.deepEqual(read(join(store, "src/config/brand.json")), alternate)
  const readme = readFileSync(join(store, "README.md"), "utf8")
  assert.ok(readme.includes(alternate.displayName))
  assert.ok(readme.includes("npm run dev:agent"))
  assert.doesNotMatch(readme, /docs\/images|creator:start|npm run create/)
  assert.ok(readFileSync(join(store, "llms.txt"), "utf8").startsWith("# " + alternate.displayName))
  const pkg = read(join(store, "package.json"))
  assert.ok(!pkg.scripts.discovery)
  assert.equal(pkg.name, "coffee-store")
  assert.ok(pkg.private && !pkg.scripts["cli:build"])
  const lock = read(join(store, "package-lock.json"))
  assert.equal(lock.name, pkg.name)
  assert.equal(lock.packages[""].name, pkg.name)
  assert.ok(!existsSync(join(store, "node_modules")))
  const cli = join(dir, "create.mjs")
  const reject = (name, code) => {
    const failed = run(process.execPath, [cli, name, "--no-start", "--json"])
    assert.equal(failed.status, 1)
    assert.equal(JSON.parse(failed.stdout).code, code)
  }
  writeFileSync(join(store, "sentinel"), "untouched")
  reject("coffee-store", "TARGET_EXISTS")
  assert.equal(readFileSync(join(store, "sentinel"), "utf8"), "untouched")
  mkdirSync(join(cwd, "empty"))
  reject("empty", "TARGET_EXISTS")
  reject("invalid name", "INVALID_NAME")
  reject("missing/folder", "PARENT_MISSING")
  assert.notEqual(brand.command, alternate.command)
})
