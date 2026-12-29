import { packages, fingerprint, contractId } from "./versions.mjs"
import { readFileSync } from "node:fs"
import { fileURLToPath } from "node:url"
import { join, posix } from "node:path"

export const root = fileURLToPath(new URL("../", import.meta.url))
const read = path => readFileSync(join(root, path), "utf8").trim()
const pkg = JSON.parse(read("package.json"))
export const brand = JSON.parse(read("src/config/brand.json"))
const topics = [
  ["Quickstart and local development", "docs/QUICKSTART.md"],
  ["From zero to your first sale", "docs/FIRST_SALE.md"],
  ["Troubleshooting by error code and symptom", "docs/TROUBLESHOOTING.md"],
  ["Architecture and data flow", "docs/ARCHITECTURE.md"],
  ["Testing and verification", "docs/TESTING.md"],
  ["First coding agent task", "docs/AGENT_WORKFLOW.md"],
  ["Task recipes", "docs/recipes/index.md"],
  ["Rebrand the storefront", "docs/recipes/brand.md"],
  ["Add a material field", "docs/recipes/material.md"],
  ["Filter orders by units", "docs/recipes/orders.md"],
  ["Build a low-stock screen", "docs/recipes/stock.md"],
  ["Admin theming and locale", "docs/THEMING.md"],
  ["Choosing the engine and starting a local demo", "docs/START_HERE.md"],
  ["Coding agent workflow and business rules", "AGENTS.md"],
  ["Store API and checkout examples", "docs/STORE_API.md"],
  ["Adding an admin module", "docs/MODULE_RECIPE.md"],
  ["Deployment and database upgrades", "docs/DEPLOYMENT.md"],
  ["License", "LICENSE"],
]

export function content(identity = brand) {
  const { displayName: name, command, site: origin = brand.site } = identity
  const pages = topics.map(([title, path]) => ({
    title, path, text: read(path).replace(/(?<![\w@:/`-])shipecom(?![\w:/`-])/g, () => name),
  }))
  const summary = pages.find(page => page.path === "docs/START_HERE.md").text.split("\n")[2].slice(2)
  const spec = JSON.parse(read("docs/openapi.json"))
  spec.info.title = name + " Store API"
  const endpoints = Object.entries(spec.paths).flatMap(([path, methods]) =>
    Object.entries(methods).map(([verb, op]) => "- `" + verb.toUpperCase() + " " + path + "` — " + op.summary))
  const release = { ...packages, contractId:contractId(spec) }
  const docsId = fingerprint([release, pages.map(({path,text}) => [path,text.replaceAll("\r\n","\n")])])
  const versions = `Engine ${release.engine} · Storefront ${release.storefront} · API contract ${release.contractId} · Docs ${docsId}`
  const profile = {
    release, docsId,
    docsIndex: origin + "/docs/index.json",
    openapi: origin + "/openapi.json",
    schemaVersion: 1, name, site: origin, license: "MIT", summary,
    distribution: { source: true, access: "public", repository: "https://github.com/yusfyamn/shipecom", publicNpmRelease: false, localCreator: command },
    runtime: { node: pkg.engines.node, npm: ">=9.6.5", database: "PostgreSQL 16", admin: "Next.js", storefront: "Astro + React" },
    scope: { storesPerInstallation: 1, currenciesPerStore: 1, shipping: "flat fee", payment: "Stripe Checkout",
      hosted: false, marketplace: false, subscriptions: false, modelKeyRequired: false },
    commands: {
      demo: "npm run dev:agent", inspect: "npm run --silent doctor -- --json", start: "npm run --silent dev:agent -- --json",
      check: "npm run smoke -- --session", verify: "npm run verify", browser: "npm run test:e2e",
    },
    documents: pages.map(({ title, path }) => ({ title, path })),
  }
  const index = [
    "# " + name, "", "> " + summary, "",
    "Source: https://github.com/yusfyamn/shipecom. Open the folder containing AGENTS.md, package.json and theme/. The creator is not published on npm. The editable demo discards database changes on exit.", "",
    versions, "",
    "Compare these versions with the local package files and docs/openapi.json. If they differ, use the checkout’s AGENTS.md and local contracts. Read only the guide for the current task.", "",
    "## Guides", "",
    ...pages.map(({ title, path }) => "- [" + title + "](" + path + ")"),
    "- [OpenAPI 3.1](docs/openapi.json)",
  ].join("\n") + "\n"
  const site = new Map()
  const published = new Set(pages.map(page => page.path))
  for (const { path, text } of pages) {
    // Source references stay readable when the file is outside the repository.
    const source = path === "docs/STORE_API.md"
      ? text.replace("(openapi.json)", "(" + profile.openapi + ")").replace("## From catalog", endpoints.join("\n") + "\n\n## From catalog")
      : text
    // Relative inline links may contain a route group such as (panel).
    const linked = source.replace(/\[([^\]\n]+)\]\(((?:[^()\s]|\([^()\s]*\))+)\)/g, (link, label, href) => {
      if (/^(?:[a-z]+:|#|\/)/i.test(href)) return link
      const [file, fragment] = href.split("#")
      const target = posix.normalize(posix.join(posix.dirname(path), file))
      const ref = target + (fragment ? "#" + fragment : "")
      if (published.has(target)) return "[" + label + "](" + profile.site + "/" + ref + ")"
      const code = "`" + ref + "`"
      return label === code ? code : label + " (" + code + ")"
    })
    site.set(path, linked + "\n")
  }
  site.set("llms-full.txt", versions + "\n\n" + pages.map(({ path }) => site.get(path)).join("\n---\n\n"))
  site.set("openapi.json", JSON.stringify(spec, null, 2) + "\n")
  site.set("project.json", JSON.stringify(profile, null, 2) + "\n")
  const webIndex = index.replace("](docs/openapi.json)", "](openapi.json)").replaceAll("](", "](" + origin + "/")
  site.set("llms.txt", webIndex.replace("## Guides", [
    "## Choose a starting point", "",
    "- [Project metadata](" + origin + "/project.json) for runtime, supported features and commands.",
    "- [Documentation index](" + profile.docsIndex + ") for task prompts, checklists, errors and API operations.",
    "- [Combined documentation](" + origin + "/llms-full.txt) for offline reading.", "",
    "## Guides",
  ].join("\n")))
  return { index, profile, site }
}
