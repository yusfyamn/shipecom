import { z } from "zod"

const id = z.string().min(1)
const minor = z.int().nonnegative()
const option = z.object({ value: z.string(), option: z.object({ title: z.string() }).optional() })
const variant = z.object({
  id, title: z.string(), sku: z.string().nullable(),
  prices: z.array(z.object({ id, amount: minor, currency_code: z.string().regex(/^[a-z]{3}$/i) })).min(1),
  options: z.array(option), inventory_quantity: z.int().nonnegative(),
  compare_at_price: minor.nullable().optional(), metadata: z.record(z.string(), z.unknown()).optional(),
})
const text = z.string().nullable()
const product = z.object({
  id, handle: id, title: z.string(), description: text, shortDescription: text, thumbnail: text,
  images: z.array(z.object({ url: z.string() })), variants: z.array(variant).min(1),
  categories: z.array(z.object({ id, name: z.string(), handle: id })),
  collectionHandles: z.array(z.string()), seoTitle: text, seoDescription: text,
})
export const productSchema = product.extend({ related: z.array(product).optional() })
export const catalogSchema = z.object({
  items: z.array(productSchema), count: z.int().nonnegative(), page: z.int().positive(), limit: z.int().positive(),
})
export const collectionSchema = z.object({
  title: text, handle: z.string().default(""), products: z.array(productSchema),
  page: z.int().positive(), count: z.int().nonnegative(),
})
export const detailSchema = z.object({ product: productSchema })
export const quoteSchema = z.object({ prices: z.record(id, z.object({ priceAmount: minor, productId: id })) })
export type Product = z.infer<typeof productSchema>
export type ProductVariant = z.infer<typeof variant>
export type VariantOption = z.infer<typeof option>
export type ProductPage = z.infer<typeof catalogSchema>
