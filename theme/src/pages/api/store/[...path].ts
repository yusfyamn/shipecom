import type { APIRoute } from "astro"

/**
 * Browser-side store API proxy. In dev the Vite proxy does this job; in
 * production this route forwards /api/store/* to the engine, so the browser
 * only ever talks to the theme's own origin (cookies included).
 */
const apiBase = () => process.env.API_BASE_URL ?? import.meta.env.API_BASE_URL ?? "http://127.0.0.1:3000"

const forward: APIRoute = async ({ params, request }) => {
  const url = new URL(request.url)
  const target = `${apiBase()}/api/store/${params.path ?? ""}${url.search}`
  const headers = new Headers(request.headers)
  headers.delete("host")
  const hasBody = request.method !== "GET" && request.method !== "HEAD"
  const upstream = await fetch(target, {
    method: request.method,
    headers,
    body: hasBody ? await request.arrayBuffer() : undefined,
    redirect: "manual",
  }).catch(() => null)
  if (!upstream) return new Response(JSON.stringify({ error: "Store API unavailable." }), { status: 502 })

  const responseHeaders = new Headers(upstream.headers)
  responseHeaders.delete("content-encoding")
  return new Response(upstream.body, { status: upstream.status, headers: responseHeaders })
}

export const GET = forward
export const POST = forward
export const PATCH = forward
export const PUT = forward
export const DELETE = forward
