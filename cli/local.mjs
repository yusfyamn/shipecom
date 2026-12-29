import { brand, template } from "./build.mjs"
import { create } from "./create.mjs"

await create(brand, template, process.argv.slice(2))
