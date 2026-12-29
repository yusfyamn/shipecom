import { formatPrice, priceOf } from "./money"
import { activeStore } from "./store"
import type { Category, Product } from "./types"

export const PAGE_SIZE = 12

/**
 * Price bands in minor units. The cuts are round numbers of the major unit
 * (50, 100, 200), scaled to whatever the store charges in, so a yen store
 * does not end up filtering by half a yen.
 */
export function priceBands(): { label: string; min: number; max: number }[] {
 const unit = 10 ** decimalsOf(activeStore.currency)
 const bounds = [0, 50, 100, 200].map((cut) => cut * unit)
 // Drop the trailing decimals so a band reads "€50" rather than "€50.00".
 const label = (amount: number) => formatPrice(amount).replace(/[.,]0+$/, "")
 return [
 { label: `Under ${label(bounds[1])}`, min: bounds[0], max: bounds[1] },
 { label: `${label(bounds[1])} – ${label(bounds[2])}`, min: bounds[1], max: bounds[2] },
 { label: `${label(bounds[2])} – ${label(bounds[3])}`, min: bounds[2], max: bounds[3] },
 { label: `${label(bounds[3])} and up`, min: bounds[3], max: Infinity },
 ]
}

function decimalsOf(currency: string): number {
 try {
 const part = new Intl.NumberFormat("en", { style: "currency", currency })
 .formatToParts(1)
 .find((entry) => entry.type === "fraction")
 return part?.value.length ?? 0
 } catch {
 return 2
 }
}

export const SORTS = [
  { value: "", label: "Featured" },
  { value: "price-asc", label: "Price, low to high" },
  { value: "price-desc", label: "Price, high to low" },
  { value: "title", label: "Name, A–Z" },
] as const

type ListingQuery = {
  sort: string
  price: number | null
  colors: string[]
  sizes: string[]
  page: number
}

export function readListingQuery(params: URLSearchParams): ListingQuery {
  const priceRaw = params.get("price")
  const price = priceRaw === null ? NaN : Number(priceRaw)
  const page = Number(params.get("page"))
  return {
    sort: params.get("sort") ?? "",
    price: Number.isInteger(price) && price >= 0 && price < priceBands().length ? price : null,
 colors: params.get("colors")?.split(",").filter(Boolean) ?? [],
 sizes: params.get("sizes")?.split(",").filter(Boolean) ?? [],
 page: Number.isInteger(page) && page > 0 ? page : 1,
  }
}

/** Rebuild the current URL with one parameter changed. Null removes it. */
export function withParam(url: URL, key: string, value: string | null): string {
  const next = new URLSearchParams(url.searchParams)
  if (value === null) next.delete(key)
  else next.set(key, value)
  if (key !== "page") next.delete("page")
  const query = next.toString()
  return query ? `${url.pathname}?${query}` : url.pathname
}

/** Every value a product offers for one option, such as Color or Size. */
function optionValues(product: Product, title: string): string[] {
  const values = new Set<string>()
  for (const variant of product.variants) {
    for (const option of variant.options) {
      if (option.option?.title.toLowerCase() === title) values.add(option.value)
    }
  }
  return [...values]
}

/** Narrow and order a product list. The API has no sort or filter params yet. */
export function applyListing(products: Product[], query: ListingQuery): Product[] {
 const bands = priceBands()
 const band = query.price !== null ? bands[query.price] : null
 const colors = query.colors.map((color) => color.toLowerCase())
 const sizes = query.sizes.map((size) => size.toLowerCase())
 const filtered = products.filter((product) => {
 const price = priceOf(product)
 if (band && (price === null || price < band.min || price >= band.max)) return false
 if (colors.length > 0 && !optionValues(product, "color").some((value) => colors.includes(value.toLowerCase()))) return false
 if (sizes.length > 0 && !optionValues(product, "size").some((value) => sizes.includes(value.toLowerCase()))) return false
 return true
 })
  return filtered.sort((a, b) => {
    if (query.sort === "title") return a.title.localeCompare(b.title)
    if (query.sort === "price-asc" || query.sort === "price-desc") {
      const direction = query.sort === "price-asc" ? 1 : -1
      return ((priceOf(a) ?? 0) - (priceOf(b) ?? 0)) * direction
    }
    return 0
  })
}

/** Option values that actually appear in the list, so a filter never offers a dead choice. */
export function optionsIn(products: Product[], title: string): string[] {
  const values = new Set<string>()
  for (const product of products) {
    for (const value of optionValues(product, title)) values.add(value)
  }
  return [...values].sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
}

/** Flat list of a tree, each node with its parent handle. */
export function flatten(categories: Category[], parent: string | null = null): Array<Category & { parent: string | null }> {
  return categories.flatMap((category) => [
    { ...category, parent },
    ...flatten(category.category_children, category.handle),
  ])
}
