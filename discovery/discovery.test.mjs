import test from "node:test"
import assert from "node:assert/strict"
import { existsSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { content, root, brand } from "./content.mjs"
import { briefs, prompt, report } from "./benchmark.mjs"

test("both indexes resolve and cover setup, license and checkout", () => {
  const { index, site, profile } = content()
  for (const doc of profile.documents) {
    assert.ok(index.includes("(" + doc.path + ")"))
    assert.ok(existsSync(join(root, doc.path)))
    assert.ok(site.get("llms-full.txt").includes(site.get(doc.path)))
  }
  for (const [, path] of site.get("llms.txt").matchAll(/\]\(([^)]+)\)/g)) {
    // Astro generates the docs index during the site build.
    if (path !== profile.docsIndex) assert.ok(site.has(new URL(path).pathname.slice(1)), path)
  }
  assert.match(site.get("llms-full.txt"), /POST \/checkout/)
  assert.ok(!site.has(".env") && !site.has(".env.example"))
  assert.equal(profile.distribution.publicNpmRelease, false)
  const pkg = JSON.parse(readFileSync(join(root, "package.json")))
  for (const command of Object.values(profile.commands)) {
    const script = command.match(/run (?:--silent )?([^ ]+)/)[1]
    assert.ok(Object.hasOwn(pkg.scripts, script), script)
  }
})

test("rebranding propagates through the web snapshot", () => {
  const { index, site } = content({ command: "sample-engine", displayName: "Sample Engine" })
  for (const text of [index, site.get("llms.txt"), site.get("llms-full.txt"), site.get("project.json")])
    assert.ok(text.includes("Sample Engine"))
  assert.equal(JSON.parse(site.get("project.json")).distribution.localCreator, "sample-engine")
})

test("blind prompts stay neutral and controls do not inflate the result", () => {
  for (const task of Object.keys(briefs)) {
    assert.ok(!prompt(task, "blind").toLowerCase().includes(brand.displayName.toLowerCase()))
    assert.ok(prompt(task, "shortlist").includes(brand.displayName))
  }
  const trial = { campaign: "example", model: "fixture", run: "1", task: "coffee", mode: "blind",
    outcome: "selected", reason: "test", source: "https://example.org/fixture" }
  const [organic, named] = report([trial, { ...trial, task: "hosted" }, { ...trial, mode: "shortlist" }])
  assert.equal(organic.eligibleTrials, 1)
  assert.equal(organic.organicMentions, 1)
  assert.equal(organic.unsuitableSelections, 1)
  assert.equal(named.organicMentions, null)
  assert.throws(() => report([trial, trial]))
  assert.throws(() => report([{ ...trial, source: "" }]))
})

test("README and launch guide link to existing local files", () => {
  for (const file of ["README.md", "discovery/GITHUB.md"]) {
    const markdown = readFileSync(join(root, file), "utf8")
    for (const [, path] of markdown.matchAll(/\]\(([^)#]+)(?:#[^)]*)?\)/g)) {
      if (!/^https?:/.test(path)) assert.ok(existsSync(join(root, file, "..", path)), path)
    }
  }
})

test("recipes reference existing source files, commands and acceptance checks", () => {
  const { profile } = content()
  const recipes = profile.documents.filter(d => d.path.startsWith("docs/recipes/"))
  const overview = readFileSync(join(root,"docs/recipes/index.md"),"utf8")
  const scripts = JSON.parse(readFileSync(join(root,"package.json"))).scripts
  for (const {path} of recipes) {
    const text = readFileSync(join(root,path),"utf8")
    if (!path.endsWith("/index.md")) {
      assert.ok(overview.includes("(" + path.split("/").pop() + ")"))
      assert.ok(text.includes("## Agent prompt") && text.includes("## Verify the result"))
    }
    for (const [,file] of text.matchAll(/`((?:theme\/)?(?:src|tests)\/[^`]+\.(?:tsx?|astro))`/g))
      assert.ok(existsSync(join(root,file)), file)
    for (const [,cmd] of text.matchAll(/npm run ([\w:-]+)/g))
      assert.ok(Object.hasOwn(scripts,cmd), cmd)
  }
})

test("agent handoff keeps checkout paths and resolves published guides", () => {
  const { site, profile } = content()
  const task = site.get("docs/AGENT_WORKFLOW.md")
  for (const path of ["src/app/(panel)/orders/page.tsx", "src/features/orders/queries.ts",
    "src/features/orders/filters.ts", "tests/filters.test.ts"]) {
    assert.ok(existsSync(join(root, path)), path)
    assert.ok(task.includes("`" + path + "`"), path)
    assert.ok(site.get("llms-full.txt").includes(path), path)
  }
  assert.ok(task.includes("[Store API](" + profile.site + "/docs/STORE_API.md)"))
  assert.ok(site.get("AGENTS.md").includes("docs/AGENT_BENCHMARK.md#prior-setup-evidence"))
  for (const {path} of profile.documents) {
    for (const [,href] of site.get(path).matchAll(/\]\((https?:[^)]+)\)/g)) {
      const url = new URL(href)
      if (url.origin === profile.site) assert.ok(site.has(url.pathname.slice(1)), href)
    }
  }
})

test("testing guide references available package scripts and test files", () => {
  const guide = readFileSync(join(root, "docs/TESTING.md"), "utf8")
  for (const [,name,prefix] of guide.matchAll(/npm (?:run )?([\w:-]+)(?: --prefix (theme|\.\.\/landing))?/g)) {
    if (name === "ci" || prefix === "../landing") continue
    const {scripts} = JSON.parse(readFileSync(join(root,prefix || ".", "package.json"), "utf8"))
    assert.ok(Object.hasOwn(scripts, name), name)
  }
  for (const [file] of guide.matchAll(/tests\/[\w-]+\.test\.ts/g)) assert.ok(existsSync(join(root,file)),file)
})

test("package versions and API identity agree across agent entry points", () => {
  const { index, site, profile } = content()
  const api = JSON.parse(site.get("openapi.json"))
  const manifest = file => JSON.parse(readFileSync(join(root, file), "utf8"))
  assert.equal(profile.release.engine, manifest("package.json").version)
  assert.equal(profile.release.storefront, manifest("theme/package.json").version)
  assert.equal(api.info.version, profile.release.engine)
  assert.deepEqual(api.info["x-shipecom"], profile.release)
  assert.equal(content().profile.docsId, profile.docsId)
  assert.ok(site.get("llms.txt").includes("(" + profile.docsIndex + ")"))
  for (const text of [index,site.get("llms.txt"),site.get("llms-full.txt")]) {
    assert.ok(text.includes(profile.docsId))
    assert.ok(text.includes(profile.release.contractId))
  }
  const renamed = content({...brand, displayName:"Trial Store"}).profile
  assert.notEqual(renamed.docsId, profile.docsId)
  assert.equal(renamed.release.contractId, profile.release.contractId)
})
