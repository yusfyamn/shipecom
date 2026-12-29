import { catalogSchema, detailSchema, collectionSchema } from "./contracts"
import type { Category, Product, ProductPage } from "./types"
import type { PublicSettings } from "./settings"

/**
 * Reads for the storefront. Server pages call the engine directly; the browser
 * uses the same paths, which the dev server proxies to the engine.
 */
/**
 * Read at runtime on the server so one build works in dev, Docker, and any
 * host without rebuilding. In the browser the theme's own /api/store proxy
 * route is used instead.
 */
const origin =
  typeof process !== "undefined" && process.env.API_BASE_URL
    ? process.env.API_BASE_URL
    : (import.meta.env.API_BASE_URL ?? "http://127.0.0.1:3000")

async function get<T>(path: string, schema?: { parse: (value: unknown) => T }): Promise<T | null> {
  const base = import.meta.env.SSR ? origin : ""
  try {
    const response = await fetch(`${base}${path}`)
    if (!response.ok) {
      if (schema && response.status !== 404) throw new Error("Store unavailable")
      return null
    }
    const data = await response.json()
    return schema ? schema.parse(data) : data
  } catch (error) {
    if (schema) throw error
    return null
  }
}

export function listProducts(params: Record<string, string | number> = {}): Promise<ProductPage | null> {
  const query = new URLSearchParams(
    Object.entries(params).map(([key, value]) => [key, String(value)]),
  ).toString()
  return get<ProductPage>(`/api/store/products${query ? `?${query}` : ""}`, catalogSchema)
}

/**
 * Every product matching the params, walking the API's pages. Listing pages
 * filter and sort on the server, so they need the whole catalog rather than
 * the first page the API hands back.
 */
export async function listAllProducts(params: Record<string, string | number> = {}): Promise<Product[]> {
  const items: Product[] = []
  let page = 1
  for (;;) {
    const data = await listProducts({ ...params, limit: 60, page })
    if (!data) throw new Error("Catalog unavailable")
    items.push(...data.items)
    if (items.length >= data.count || data.items.length === 0) break
    page += 1
  }
  return items
}

export async function getProduct(handle: string): Promise<Product | null> {
  const data = await get<{ product: Product }>(`/api/store/products/${handle}`, detailSchema)
  return data?.product ?? null
}

export async function getSettings(): Promise<PublicSettings | null> {
  const data = await get<{ settings: PublicSettings }>("/api/store/settings")
  return data?.settings ?? null
}

export function listCategories(): Promise<{ categories: Category[] } | null> {
  return get<{ categories: Category[] }>("/api/store/categories")
}

type Collection = {
 title: string | null
 handle: string
 products: Product[]
  count: number
  page: number
}

export async function getCollection(handle: string): Promise<Collection | null> {
  const first = await get<Collection>(`/api/store/collections/${handle}?limit=60&page=1`, collectionSchema)
  if (!first || first.title === null) return null
  const products = [...first.products]
  let page = 2
  while (products.length < first.count) {
    const next = await get<Collection>(`/api/store/collections/${handle}?limit=60&page=${page}`, collectionSchema)
    if (!next || next.products.length === 0) break
    products.push(...next.products)
    page += 1
  }
  return { ...first, products }
}
