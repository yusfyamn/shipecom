import type { APIRoute } from "astro"

// The seeded images live in the engine's public directory. Keep their URLs
// same-origin in the built storefront as well as in Vite development.
const forward: APIRoute = async ({ request }) => {
  const { pathname, search } = new URL(request.url)
  const base = (process.env.API_BASE_URL ?? import.meta.env.API_BASE_URL ?? "http://127.0.0.1:3000").replace(/\/$/, "")
  const headers = new Headers()
  for (const name of ["if-modified-since", "if-none-match", "range"]) {
    const value = request.headers.get(name)
    if (value) headers.set(name, value)
  }
  const upstream = await fetch(`${base}${pathname}${search}`, {
    method: request.method,
    headers,
    redirect: "manual",
  }).catch(() => null)
  if (!upstream) return new Response(null, { status: 502 })
  if (!upstream.ok && upstream.status !== 304) return new Response(null, { status: upstream.status })

  const responseHeaders = new Headers(upstream.headers)
  if (responseHeaders.has("content-encoding")) {
    responseHeaders.delete("content-encoding")
    responseHeaders.delete("content-length")
  }
  return new Response(upstream.body, { status: upstream.status, headers: responseHeaders })
}

export const GET = forward
export const HEAD = forward
