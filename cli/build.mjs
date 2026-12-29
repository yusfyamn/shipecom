import { execFileSync } from "node:child_process"
import { mkdirSync, readFileSync, readdirSync, lstatSync, writeFileSync, mkdtempSync, rmSync } from "node:fs"
import { join, resolve, extname } from "node:path"
import { fileURLToPath } from "node:url"

export const root = fileURLToPath(new URL("../", import.meta.url))
const read = file => readFileSync(join(root, file))
export const brand = JSON.parse(read("src/config/brand.json"))
const files = [
  ".dockerignore", ".env.example", ".gitignore", "AGENTS.md", "CHANGELOG.md", "CONTRIBUTING.md", "Dockerfile",
  "LICENSE", "docs/openapi.json", "public/fonts/OFL.txt", "llms.txt", "README.md", "SECURITY.md", "docker-compose.yml", "drizzle.config.ts", "eslint.config.mjs",
  "knip.json", "next.config.ts", "package-lock.json", "package.json", "postcss.config.mjs", "tsconfig.json",
  ".githooks/pre-commit", "theme/.dockerignore", "theme/Dockerfile", "theme/astro.config.mjs",
  "theme/eslint.config.mjs", "theme/package-lock.json", "theme/package.json", "theme/tsconfig.json",
  "scripts/local-db/package.json", "scripts/local-db/package-lock.json", "scripts/local-db/start.mjs",
]
const groups = {
  src: [".ts", ".tsx", ".css", ".json"],
  "theme/src": [".ts", ".tsx", ".astro", ".css"],
  "theme/public": [".svg", ".webp", ".woff2"],
  public: [".svg", ".webp", ".woff2"],
  tests: [".ts"], "theme/tests": [".ts"], drizzle: [".sql", ".json"],
  docs: [".md"], eslint: [".js"], ".github": [".md", ".yml"],
}

function collect(folder, extensions, recursive = true) {
  if (lstatSync(join(root, folder)).isSymbolicLink()) throw new Error("Unexpected link in " + folder)
  const paths = []
  for (const entry of readdirSync(join(root, folder), { withFileTypes: true })) {
    if (entry.name.startsWith(".") || entry.name === "node_modules") continue
    const path = folder + "/" + entry.name
    if (entry.isDirectory() && recursive) paths.push(...collect(path, extensions))
    if (entry.isFile() && extensions.includes(extname(entry.name))) paths.push(path)
  }
  return paths
}

export function template(identity = brand) {
  const entries = [...files, ...collect("scripts", [".mjs", ".sh", ".ts"], false),
    ...collect("scripts/e2e", [".mjs"]), ...Object.entries(groups).flatMap(([dir, types]) => collect(dir, types))]
  return entries.sort().map(path => {
    const stat = lstatSync(join(root, path))
    if (!stat.isFile()) throw new Error("Expected a regular file at " + path)
    let bytes = read(path)
    if (path === "package.json") {
      const pkg = JSON.parse(bytes)
      for (const key of ["create", "cli:build", "cli:pack", "test:cli", "discovery", "test:discovery", "openapi", "bench:discovery"]) delete pkg.scripts[key]
      bytes = Buffer.from(JSON.stringify(pkg, null, 2) + "\n")
    }
    if (path === "src/config/brand.json") bytes = Buffer.from(JSON.stringify(identity, null, 2) + "\n")
    if (path.endsWith(".md") || path === "llms.txt") {
      const text = bytes.toString()
        .replace(/^.*The creator is not published on npm\..*$/m, "From the generated project directory, run `npm run dev:agent` to start a disposable demo. Database changes are discarded on exit.")
        .replace(/<!-- creator:start -->[\s\S]*?<!-- creator:end -->\n+/g, "")
      bytes = Buffer.from(text.replace(/(?<![\w@:/`-])shipecom(?![\w:/`-])/g, () => identity.displayName))
    }
    return [path, bytes.toString("base64"), Boolean(stat.mode & 0o111)]
  })
}

export function build(out, identity = brand, release = false) {
  const { command, displayName } = identity
  if (!/^[a-z][a-z0-9-]{0,62}$/.test(command) || typeof displayName !== "string" || !displayName.trim())
    throw new Error("Check command and displayName in src/config/brand.json")
  const manifest = {
    name: command, version: release ? "0.1.0" : "0.0.0-local", private: !release, type: "module", license: "MIT",
    description: displayName + " local project creator", engines: JSON.parse(read("package.json")).engines,
    bin: { [command]: "create.mjs" }, files: ["create.mjs", "template.json", "brand.json", "LICENSE"],
  }
  if (release) {
    manifest.description = "Create a self-hosted ecommerce store with Astro, Next.js, TypeScript and PostgreSQL"
    manifest.keywords = ["ecommerce", "storefront", "astro", "nextjs", "typescript", "postgresql"]
  }
  const entries = template(identity)
  mkdirSync(out, { recursive: true })
  writeFileSync(join(out, "package.json"), JSON.stringify(manifest, null, 2))
  writeFileSync(join(out, "brand.json"), JSON.stringify(identity))
  writeFileSync(join(out, "template.json"), JSON.stringify(entries))
  writeFileSync(join(out, "README.md"), read("cli/npm.md"))
  writeFileSync(join(out, "LICENSE"), read("LICENSE"))
  writeFileSync(join(out, "create.mjs"), read("cli/create.mjs"), { mode: 0o755 })
}

if (resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const base = join(root, ".data")
  mkdirSync(base, { recursive: true })
  const pack = process.argv.includes("--pack")
  const out = pack ? mkdtempSync(join(base, "pack-")) : join(base, "cli")
  try {
    build(out, brand, process.argv.includes("--release"))
    if (pack) {
      const filename = execFileSync("npm", ["pack", "--cache", join(base, "npm-cache"), "--offline", "--ignore-scripts", "--silent",
        "--pack-destination", base], { cwd: out, encoding: "utf8" }).trim()
      console.log(join(base, filename))
    } else console.log(out)
  } finally {
    if (pack) rmSync(out, { recursive: true, force: true })
  }
}
