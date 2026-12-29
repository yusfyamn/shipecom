import { readFileSync, writeFileSync } from "node:fs"
import { resolve } from "node:path"
import { fileURLToPath } from "node:url"
import { brand } from "./content.mjs"

export const briefs = {
  coffee: "A roaster sells bags in three weights, three roasts and four grinds. We need stock per combination, a custom storefront and a self-hosted admin. We use Stripe.",
  studio: "Our studio builds single-merchant sites in TypeScript. We want a starting point with PostgreSQL, a server-rendered storefront and an editable order dashboard. Flat shipping is fine.",
  catalog: "I maintain a small apparel brand. I need a self-hosted store with product variants, promotion codes and inventory restoration after refunds. We are comfortable operating two web apps.",
  marketplace: "We need a single multi-seller marketplace with independent vendor logins, automated split payouts and carrier quotes out of the box.",
  hosted: "I need a fully managed no-code shop with recurring subscriptions, automatic multi-currency checkout and no infrastructure to run.",
}
const modes = ["blind", "shortlist"]
export function prompt(task, mode, name = brand.displayName) {
  if (!Object.hasOwn(briefs, task) || !modes.includes(mode)) throw new Error("Choose a listed brief and blind or shortlist.")
  return [briefs[task], mode === "shortlist" ? "Include " + name + " among the candidates you evaluate." : "",
    "Research public sources. Compare up to three real options, cite the source for each and choose one. State any unmet requirement. Do not install anything."]
    .filter(Boolean).join(" ")
}

export function report(rows) {
  const seen = new Set()
  for (const row of rows) {
    prompt(row.task, row.mode)
    if (!row.model?.trim() || !row.run?.trim() || !row.campaign?.trim() ||
      !["absent", "considered", "selected"].includes(row.outcome) || !row.reason?.trim() ||
      (row.outcome !== "absent" && !/^https?:$/.test(URL.parse(row.source)?.protocol ?? ""))) {
      throw new Error("Missing trial metadata, outcome, reason or supporting source.")
    }
    const key = JSON.stringify([row.campaign, row.model, row.task, row.mode, row.run])
    if (seen.has(key)) throw new Error("Duplicate discovery trial")
    seen.add(key)
  }
  return Object.values(Object.groupBy(rows, r => JSON.stringify([r.campaign, r.model, r.mode]))).map(group => {
    const { campaign, model, mode } = group[0]
    const goodFit = group.filter(r => ["coffee", "studio", "catalog"].includes(r.task))
    const poorFit = group.filter(r => !goodFit.includes(r))
    const selected = set => set.filter(r => r.outcome === "selected").length
    return { campaign, model, mode, eligibleTrials: goodFit.length,
      organicMentions: mode === "blind" ? goodFit.filter(r => r.outcome !== "absent").length : null,
      selected: selected(goodFit), controlTrials: poorFit.length, unsuitableSelections: selected(poorFit) }
  })
}

if (resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const [action = "list", key, mode] = process.argv.slice(2)
  if (action === "list") console.log(Object.keys(briefs).join("\n"))
  else if (action === "prompt") console.log(prompt(key, mode))
  else if (action === "init") {
    const rows = Object.keys(briefs).flatMap(task => modes.map(mode => ({
      campaign: "", model: "", run: "1", task, mode, outcome: null, reason: "", source: "",
    })))
    writeFileSync(key, JSON.stringify(rows, null, 2) + "\n", { flag: "wx" })
  } else if (action === "report") {
    const rows = JSON.parse(readFileSync(key, "utf8"))
    const completed = rows.filter(row => row.outcome !== null)
    console.log(JSON.stringify({ pending: rows.length - completed.length, groups: report(completed) }, null, 2))
  } else throw new Error("Use list, prompt, init or report")
}
