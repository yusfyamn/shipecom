import { mkdirSync, readFileSync, writeFileSync } from "node:fs"
import { dirname, join } from "node:path"
import { root, content } from "./content.mjs"

const check = process.argv.includes("--check")
const { index, site } = content()
function output(path, text) {
  if (check) {
    if (readFileSync(path, "utf8") !== text) throw new Error("Outdated discovery file " + path)
    return
  }
  mkdirSync(dirname(path), { recursive: true })
  writeFileSync(path, text)
}
output(join(root, "llms.txt"), index)
if (process.argv.includes("--landing")) {
  const landing = join(root, "../landing")
  if (JSON.parse(readFileSync(join(landing, "package.json"))).name !== "shipecom-landing")
    throw new Error("Expected the sibling landing workspace.")
  for (const screen of ["shop", "dashboard", "products"]) {
    const path = "docs/images/" + screen + ".png"
    const source = readFileSync(join(root, path))
    const target = join(landing, "public", path)
    if (check) {
      if (!source.equals(readFileSync(target))) throw new Error("Outdated screenshot " + path)
    } else output(target, source)
  }
  for (const [path, text] of site) output(join(landing, "public", path), text)
}
console.log(check ? "Discovery files are current." : "Local discovery files updated.")
