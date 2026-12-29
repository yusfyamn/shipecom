import { inArray, or } from "drizzle-orm"
import { getDb } from "./drizzle"
import { productVariants, products } from "./schema"

type Line = { productId: string | null; variantId: string | null; name?: string | null }

type LineFacts = { image?: string; price: number }

export type LineImages = {
  byProduct: Map<string, LineFacts>
  byVariant: Map<string, LineFacts>
  byTitle: Map<string, LineFacts>
}

function firstGalleryUrl(metadata: unknown): string | undefined {
  if (!metadata || typeof metadata !== "object") return undefined
  const urls = (metadata as { galleryUrls?: unknown }).galleryUrls
  if (!Array.isArray(urls)) return undefined
  return urls.find((url): url is string => typeof url === "string" && url.length > 0)
}

/** Variant photo first, otherwise the product's first gallery image. */
export async function imagesForLines(items: Line[]): Promise<LineImages> {
  const productIds = [...new Set(items.flatMap((item) => (item.productId ? [item.productId] : [])))]
  const variantIds = [...new Set(items.flatMap((item) => (item.variantId ? [item.variantId] : [])))]
  const titles = [...new Set(items.flatMap((item) => (item.name?.trim() ? [item.name.trim()] : [])))]
  const db = getDb()
  const productWhere = [
    productIds.length ? inArray(products.id, productIds) : undefined,
    titles.length ? inArray(products.title, titles) : undefined,
  ].filter((part) => part !== undefined)
  const [productRows, variantRows] = await Promise.all([
    productWhere.length
      ? db
          .select({
            id: products.id,
            title: products.title,
            metadata: products.metadata,
            priceAmountMinor: products.priceAmountMinor,
          })
          .from(products)
          .where(productWhere.length === 1 ? productWhere[0] : or(...productWhere))
      : [],
    variantIds.length
      ? db
          .select({
            id: productVariants.id,
            imageUrl: productVariants.imageUrl,
            priceAmountMinor: productVariants.priceAmountMinor,
          })
          .from(productVariants)
          .where(inArray(productVariants.id, variantIds))
      : [],
  ])
  const byProduct = new Map<string, LineFacts>()
  const byTitle = new Map<string, LineFacts>()
  for (const row of productRows) {
    const facts = { image: firstGalleryUrl(row.metadata), price: row.priceAmountMinor }
    byProduct.set(row.id, facts)
    byTitle.set(row.title, facts)
  }
  const byVariant = new Map<string, LineFacts>()
  for (const row of variantRows) {
    byVariant.set(row.id, { image: row.imageUrl || undefined, price: row.priceAmountMinor })
  }
  return { byProduct, byVariant, byTitle }
}

function factsForLine(item: Line, images: LineImages): LineFacts | undefined {
  const variant = item.variantId ? images.byVariant.get(item.variantId) : undefined
  const product = item.productId ? images.byProduct.get(item.productId) : undefined
  const named = item.name?.trim() ? images.byTitle.get(item.name.trim()) : undefined
  const price = variant?.price ?? product?.price ?? named?.price
  const image = variant?.image ?? product?.image ?? named?.image
  if (price == null && !image) return undefined
  return { image, price: price ?? 0 }
}

export function imageForLine(item: Line, images: LineImages): string | undefined {
  return factsForLine(item, images)?.image
}

/** Catalog price for a line that was saved without one. */
export function priceForLine(item: Line, images: LineImages): number | undefined {
  return factsForLine(item, images)?.price
}
