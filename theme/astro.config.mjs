import node from "@astrojs/node"
import react from "@astrojs/react"
import tailwindcss from "@tailwindcss/vite"
import { defineConfig } from "astro/config"

const api = process.env.API_BASE_URL ?? "http://127.0.0.1:3000"

export default defineConfig({
  site: process.env.PUBLIC_SITE_URL ?? "http://localhost:4322",
 output: "server",
 adapter: node({ mode: "standalone" }),
 integrations: [react()],
  vite: {
    plugins: [tailwindcss()],
    server: {
 proxy: {
 "/api/store": { target: api, changeOrigin: true },
 // Demo photos live in the engine's public folder and ship with the repo.
 "/VARN-Products": { target: api, changeOrigin: true },
 },
    },
  },
})
