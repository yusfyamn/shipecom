import { readFileSync } from "node:fs"
import { join } from "node:path"
import assert from "node:assert/strict"
import { root, content } from "./content.mjs"

const dist = join(root, "../landing/dist")
const read = path => readFileSync(join(dist, path), "utf8")
const { site, profile } = content()
for (const [file, expected] of site) assert.equal(read(file), expected, file)
const home = read("index.html")
assert.ok(home.includes('rel="canonical" href="' + profile.site + '/"'))
assert.ok(!home.includes('content="noindex"'))
assert.ok(home.includes('href="/docs/"') && home.includes('href="/docs/agents/"'))
assert.ok(home.includes('href="/docs/#start-the-store"'))
assert.equal(home.match(/data-setup-prompt=/g)?.length, 3)
assert.ok(!home.includes('id="start-dialog"'))
assert.ok(read("developers/index.html").includes("url=/docs/"))
const guide = read("docs/index.html")
assert.ok(guide.includes('id="start-the-store"') && guide.includes(profile.commands.demo))
assert.ok(guide.includes('Read AGENTS.md and check my environment'))
for (const screen of ["shop", "dashboard", "products"]) {
  const file = "docs/images/" + screen + ".png"
  assert.ok(guide.includes('src="/' + file + '"'))
  assert.ok(readFileSync(join(dist, file)).equals(readFileSync(join(root, file))), file)
}
assert.ok(read("docs/overview/index.html").includes(profile.commands.start))
const sitemap = read("sitemap.xml")
const sources = new Set()
for (const section of JSON.parse(read("docs/search.json"))) {
  const [path, id] = section.url.split("#")
  const html = read(path.slice(1) + "index.html")
  assert.ok(sitemap.includes("<loc>" + profile.site + path + "</loc>"), path)
  if (id) assert.ok(html.includes('id="' + id + '"'), section.url)
  const raw = html.match(/type="text\/markdown" href="\/([^"]+)"/)?.[1]
  assert.ok(site.has(raw), path)
  sources.add(raw)
}
const docsIndex = JSON.parse(read("docs/index.json"))
const {pages} = docsIndex
assert.equal(profile.docsIndex, profile.site + "/docs/index.json")
assert.equal(docsIndex.project, profile.site + "/project.json")
assert.deepEqual(docsIndex.release, profile.release)
assert.equal(docsIndex.docsId, profile.docsId)
assert.ok(home.includes('href="/docs/index.json"'))
assert.ok(guide.includes(pages.find(page => page.source === "docs/QUICKSTART.md").prompt))
assert.equal(pages.length, sources.size)
for (const page of pages) {
  const url = new URL(page.url)
  assert.equal(url.origin, profile.site)
  const html = read(url.pathname.slice(1) + "index.html")
  const file = new URL(page.markdown)
  assert.equal(file.origin, profile.site)
  assert.equal(file.pathname, "/" + page.source)
  assert.ok(html.includes('name="shipecom:docs" content="' + docsIndex.docsId + '"'))
  if (page.group === "Task recipes" && url.pathname !== "/docs/recipes/") {
    assert.ok(read("docs/recipes/index.html").includes('href="' + url.pathname + '"'))
    const markdown = read(file.pathname.slice(1))
    assert.ok(page.prompt && markdown.includes(page.prompt), page.url)
  }
  assert.ok(sources.has(file.pathname.slice(1)) && html.includes('href="' + file.pathname + '"'))
  for (const section of page.sections) {
    const target = new URL(section.url)
    assert.equal(target.href.split("#")[0], page.url)
    assert.ok(html.includes('id="' + decodeURIComponent(target.hash.slice(1)) + '"'), section.url)
  }
}
for (const {path} of profile.documents) {
  if (path.endsWith(".md")) assert.ok(sources.has(path), path)
}
for (const [, link] of read("llms.txt").matchAll(/\]\(([^)]+)\)/g)) {
  const url = new URL(link)
  assert.equal(url.origin, profile.site)
  assert.ok(read(url.pathname.slice(1)).length > 0)
}
console.log("Verified homepage links, search targets, sitemap and Markdown for", sources.size, "guides.")

const search = JSON.parse(read("docs/search.json"))
const api = JSON.parse(read("openapi.json"))
const reference = read("docs/store-api/index.html")
assert.equal(docsIndex.openapi, profile.site + "/openapi.json")
assert.deepEqual(api.info["x-shipecom"], docsIndex.release)
const operations = pages.find(page => page.source === "docs/STORE_API.md").operations
assert.ok(read("llms.txt").includes(profile.site + "/openapi.json"))
const ids = new Set()
for (const [path, methods] of Object.entries(api.paths)) {
  for (const [verb, op] of Object.entries(methods)) {
    assert.ok(!ids.has(op.operationId) && reference.includes('id="' + op.operationId + '"'), op.operationId)
    const entry = search.find(item => item.operationId === op.operationId)
    assert.equal(entry?.url, "/docs/store-api/#" + op.operationId)
    assert.equal(entry.heading, verb.toUpperCase() + " " + path)
    for (const [status, response] of Object.entries(op.responses)) {
      const sample = response.content["application/json"].example
      assert.ok(sample, op.operationId + " " + status)
      if (response.content["application/json"].schema.$ref === "#/components/schemas/Error") assert.ok(sample.error)
    }
    assert.deepEqual(operations.find(item => item.id === op.operationId), {
      id:op.operationId, method:verb.toUpperCase(), path:"/api/store"+path, url:profile.site+entry.url,
    })
    ids.add(op.operationId)
    assert.ok(read("docs/STORE_API.md").includes(verb.toUpperCase() + " " + path), path)
  }
}
assert.equal(operations.length, ids.size)
console.log("Verified Store API references for", ids.size, "operations.")

const troubleshooting = pages.find(page => page.url.endsWith("/docs/troubleshooting/"))

const troubleshootingHtml = read("docs/troubleshooting/index.html")
const codes = new Set()
for (const issue of troubleshooting.issues) {
  const { pathname, hash } = new URL(issue.url)
  assert.ok(troubleshootingHtml.includes('<details id="' + hash.slice(1) + '"'), issue.title)
  const result = search.find(item => item.url === pathname + hash)
  for (const step of [issue.check, issue.fix, issue.verify]) assert.ok(step?.trim() && result.text.includes(step))
  for (const code of issue.codes) {
    assert.ok(result.heading.includes(code) && !codes.has(code), code)
    codes.add(code)
  }
}
for (const code of ["CHECKOUT_BUSY", "DATABASE_UNAVAILABLE", "APP_TIMEOUT", "HTTP 400", "HTTP 401", "HTTP 429"]) assert.ok(codes.has(code), code)
console.log("Verified troubleshooting links and actions for", codes.size, "codes.")

const release = pages.find(page => page.url.endsWith("/docs/deployment/"))
const deployment = read("docs/deployment/index.html")
assert.ok(release.prompt && read("docs/DEPLOYMENT.md").includes(release.prompt))
assert.ok(release.checklist.length >= 7 && deployment.includes('id="release-checklist"'))
assert.ok(release.checklist.some(check => check.includes("PAYMENT_SKIP_SESSION")))
for (const check of release.checklist) {
  const item = check.replace(/`([^`]+)`/g, "<code>$1</code>")
  assert.ok(deployment.includes("<li>" + item + "</li>"), check)
}
const themeImage = readFileSync(join(root, "theme/Dockerfile"), "utf8")
assert.match(themeImage, /ARG PUBLIC_SITE_URL[^\n]*\nRUN npm run build/)
console.log("Verified deployment prompt, release checklist and theme build argument.")

const firstTask = read("docs/first-task/index.html")
assert.ok(firstTask.includes("src/app/(panel)/orders/page.tsx"))
assert.ok(firstTask.includes('href="/docs/store-api/"'))
assert.ok(guide.includes('href="/docs/troubleshooting/"'))
assert.ok(read("docs/store-api/index.html").includes('href="/docs/deployment/"'))
console.log("Verified source paths and cross-guide navigation.")

const tutorial = pages.find(page => page.url.endsWith("/docs/first-sale/"))
const walkthrough = read("docs/first-sale/index.html")
assert.ok(guide.includes('href="/docs/first-sale/"'))
assert.ok(tutorial.prompt && read("docs/FIRST_SALE.md").includes(tutorial.prompt))
assert.equal(tutorial.checklist.length, 6)
assert.ok(walkthrough.includes('id="local-checklist"'))
for (const item of tutorial.checklist) assert.ok(walkthrough.includes("<li>" + item + "</li>"), item)
for (const route of ["recipes/brand", "store-api", "deployment", "troubleshooting"]) {
  assert.ok(walkthrough.includes('href="/docs/' + route + '/"'), route)
}
console.log("Verified first-sale checklist, prompt and guide links.")

const architecture = read("docs/architecture/index.html")
for (const stage of ["browse", "checkout", "payment", "refund"]) {
  assert.ok(architecture.includes('id="' + stage + '-flow"'), stage)
  assert.ok(search.some(item => item.url === "/docs/architecture/#" + stage), stage)
}
const testing = pages.find(page => page.url.endsWith("/docs/testing/"))
assert.ok(testing.prompt && read("docs/TESTING.md").includes(testing.prompt))
assert.ok(architecture.includes('href="/docs/testing/"'))
console.log("Verified order stages and testing guide.")
