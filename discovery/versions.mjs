import { createHash } from "node:crypto"
import { readFileSync } from "node:fs"

function version(path) {
  return JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8")).version
}

export const packages = {
  engine: version("../package.json"),
  storefront: version("../theme/package.json"),
}

// Compare generated content even between package version bumps. No timestamps or local paths.
export function fingerprint(value) {
  return createHash("sha256").update(JSON.stringify(value)).digest("hex").slice(0, 16)
}

export function contractId(spec) {
  return fingerprint([spec.openapi, spec.servers, spec.paths, spec.components])
}
