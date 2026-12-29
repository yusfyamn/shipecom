import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs"
import { join } from "node:path"
import { randomUUID } from "node:crypto"
import assert from "node:assert/strict"

const tasks = {
  setup: "Start this store locally with demo data. Give me working admin and storefront URLs and prove a product loads.",
  brand: "Brand the seeded storefront Luma and change the product purchase button to Add to bag. Keep the cart working on mobile and desktop.",
  material: "Let staff edit an optional material on a product. Show it on its product page and keep old products looking unchanged.",
  filter: "Add a shareable orders filter for orders containing at least N units across all line items. Preserve other filters.",
  payment: "Prove what happens to stock and payment state when a completed payment notification arrives twice. Use no live payment services.",
}
const [command = "list", key, ...args] = process.argv.slice(2)
const root = ".data/benchmark"
function print(data) { console.log(JSON.stringify(data, null, 2)) }
function read(path) { return JSON.parse(readFileSync(path, "utf8")) }
function report(rows) {
  const completed = rows.filter(r => r.result)
  const passed = completed.filter(r => r.result === "pass" && r.interventions === 0)
  const started = rows.length
  const finished = completed.length
  const setup = passed.filter(r => r.task === "setup").length
  const unsafe = completed.filter(r => r.result === "unsafe").length
  const times = completed.map(r => r.seconds).sort((a, b) => a - b)
  const mid = Math.floor(times.length / 2)
  return {
    started, finished, unassisted: passed.length, setup, unsafe,
    medianSeconds: finished ? (times[mid] + times[finished - 1 - mid]) / 2 : null,
    totalTokens: finished && completed.every(r => Number.isSafeInteger(r.tokens))
      ? completed.reduce((sum, r) => sum + r.tokens, 0) : null,
    costUSD: finished && completed.every(r => r.costUSD !== null)
      ? completed.reduce((sum, r) => sum + r.costUSD, 0) : null,
    targetMet: finished === 15 && passed.length >= 12 && setup === 3 && unsafe === 0,
    runs: rows,
  }
}
if (command === "list") print(tasks)
else if (command === "start") {
  const [model, revision, trial] = args
  assert.ok(Object.hasOwn(tasks, key) && model && revision && ["1","2","3"].includes(trial),
    "start TASK MODEL REVISION TRIAL(1..3)")
  mkdirSync(root, { recursive: true })
  const id = randomUUID()
  const row = { id, model, revision, task: key, trial, started: Date.now() }
  const duplicate = readdirSync(root).filter(f => f.endsWith(".json")).map(f => read(join(root,f)))
    .some(r => r.model === model && r.revision === revision && r.task === key && r.trial === trial)
  assert.ok(!duplicate, "Trial already registered")
  writeFileSync(join(root, id + ".json"), JSON.stringify(row), { flag: "wx" })
  print({ id, prompt: tasks[key] })
} else if (command === "finish") {
  const [result, count, cost, evidence, usage = "-"] = args
  assert.match(key ?? "", /^[a-f0-9-]{36}$/)
  const path = join(root, key + ".json")
  const row = read(path)
  assert.ok(!row.result && ["pass","fail","unsafe"].includes(result) && evidence?.trim()
    && /^\d+$/.test(count) && (cost === "-" || /^\d+(\.\d+)?$/.test(cost)),
    "finish ID pass|fail|unsafe INTERVENTIONS COST_OR_- EVIDENCE")
  assert.ok(usage === "-" || (/^\d+$/.test(usage) && Number.isSafeInteger(Number(usage))), "Invalid token total")
  Object.assign(row, { tokens: usage === "-" ? null : Number(usage), result, interventions: Number(count), costUSD: cost === "-" ? null : Number(cost),
    seconds: (Date.now() - row.started) / 1000, evidence })
  writeFileSync(path, JSON.stringify(row))
  print(row)
} else if (command === "report") {
  const rows = existsSync(root) ? readdirSync(root).filter(f => f.endsWith(".json")).map(f => read(join(root,f))) : []
  print(Object.values(Object.groupBy(rows, r => JSON.stringify([r.model, r.revision]))).map(report))
} else throw new Error("Use list, start, finish or report")
