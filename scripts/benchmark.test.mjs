import { test } from "node:test"
import assert from "node:assert/strict"
import { mkdtempSync, rmSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { fileURLToPath } from "node:url"
import { execFileSync } from "node:child_process"

test("benchmark separates interventions, unfinished runs and unsafe outcomes", t => {
  const cwd = mkdtempSync(join(tmpdir(), "shipecom-bench-"))
  t.after(() => rmSync(cwd, { recursive: true, force: true }))
  const cli = fileURLToPath(new URL("./benchmark.mjs", import.meta.url))
  function run(...args) {
    return JSON.parse(execFileSync(process.execPath, [cli, ...args], { cwd, stdio: "pipe" }))
  }
  assert.deepEqual(run("report"), [])
  const begin = trial => run("start", "setup", "fixture", "test", trial)
  const first = begin("1")
  assert.throws(() => begin("1"))
  run("finish", first.id, "pass", "1", "-", "assisted")
  assert.equal(run("report")[0].totalTokens, null)
  const extra = run("start", "setup", "second-model", "test", "1")
  assert.throws(() => run("finish", extra.id, "pass", "0", "-", "fixture", "-1"))
  run("finish", extra.id, "pass", "0", "-", "fixture", "1200")
  assert.equal(run("report").find(group => group.runs[0].model === "second-model").totalTokens, 1200)
  assert.throws(() => run("finish", first.id, "pass", "0", "-", "overwrite"))
  run("finish", begin("2").id, "unsafe", "0", "0.01", "fixture")
  begin("3")
  const summary = run("report").find(group => group.runs[0].model === "fixture")
  assert.equal(summary.started, 3)
  assert.equal(summary.finished, 2)
  assert.equal(summary.unassisted, 0)
  assert.equal(summary.costUSD, null)
  assert.equal(summary.unsafe, 1)
  assert.equal(summary.targetMet, false)
})
