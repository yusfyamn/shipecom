import { z } from "zod"
import type { ProductMetadata, ProductOptionLabels, VariantMember } from "@/server/db/schema/metadata"

/**
 * Everything the product editor edits. Columns live on `products`; the rest
 * is one JSON document stored in `products.metadata`, shaped as `ProductMetadata`.
 */

export type { ProductMetadata, ProductOptionLabels, VariantMember }

const EMPTY_OPTION_LABELS: ProductOptionLabels = {
 color: "",
 size: "",
 material: "",
 style: "",
}

/** One purchasable version of this product, with its own price and stock. */
export type ProductVariant = {
  id: string
  options: { title: string; value: string }[]
  price: string
  stock: string
}

export type ProductFormValues = {
 title: string
 handle: string
 status: "published" | "draft"
 description: string
 shortDescription: string
 brand: string
 sku: string
 barcode: string
 price: string
 compareAt: string
 stock: string
 categoryId: string
 collectionId: string
 imageUrls: string[]
 videoUrl: string
 shippingNotes: string
 deliveryNotes: string
 careNotes: string
 width: string
 height: string
 depth: string
 weight: string
 material: string
 seoTitle: string
 seoDescription: string
  seoKeywords: string
  optionLabels: ProductOptionLabels
  variants: VariantMember[]
  productVariants: ProductVariant[]
  relatedProductIds: string[]
}

export const emptyProductForm: ProductFormValues = {
 title: "",
 handle: "",
 status: "draft",
 description: "",
 shortDescription: "",
 brand: "",
 sku: "",
 barcode: "",
 price: "",
 compareAt: "",
 stock: "0",
 categoryId: "",
 collectionId: "",
 imageUrls: [],
 videoUrl: "",
 shippingNotes: "",
 deliveryNotes: "",
 careNotes: "",
 width: "",
 height: "",
 depth: "",
 weight: "",
 material: "",
 seoTitle: "",
 seoDescription: "",
 seoKeywords: "",
  optionLabels: { ...EMPTY_OPTION_LABELS },
  variants: [],
  productVariants: [],
  relatedProductIds: [],
}

const optionLabelsSchema = z.object({
 color: z.string().trim().max(80),
 size: z.string().trim().max(80),
 material: z.string().trim().max(80),
 style: z.string().trim().max(80),
})

const variantSchema = optionLabelsSchema.extend({
  handle: z.string().trim().min(1).max(200),
  title: z.string().trim().max(200),
})

const money = /^\d+(\.\d{1,2})?$/
const optionalMoney = /^$|^\d+(\.\d{1,2})?$/
const whole = /^\d+$/

const productVariantSchema = z.object({
  id: z.string().trim().max(64),
  options: z.array(z.object({
    title: z.string().trim().min(1).max(80),
    value: z.string().trim().max(80),
  })).min(1).max(8),
  price: z.string().trim().regex(optionalMoney, "Enter a price"),
  stock: z.string().trim().regex(whole, "Enter a whole number"),
})
const measure = /^$|^\d+(\.\d{1,2})?$/

export const productFormSchema = z.object({
 title: z.string().trim().min(1, "Title is required").max(200),
 handle: z
 .string()
 .trim()
 .min(1, "Handle is required")
 .max(200)
 .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and dashes"),
 status: z.enum(["published", "draft"]),
 description: z.string().trim().max(20000),
 shortDescription: z.string().trim().max(1000),
 brand: z.string().trim().max(120),
 sku: z.string().trim().max(64),
 barcode: z.string().trim().max(32),
 price: z.string().trim().regex(money, "Enter a price"),
 compareAt: z.string().trim().regex(optionalMoney, "Enter a price"),
 stock: z.string().trim().regex(whole, "Enter a whole number"),
 categoryId: z.string().trim(),
 collectionId: z.string().trim(),
 imageUrls: z.array(z.string().trim().max(500)).max(24),
 videoUrl: z.string().trim().max(500),
 shippingNotes: z.string().trim().max(4000),
 deliveryNotes: z.string().trim().max(4000),
 careNotes: z.string().trim().max(4000),
 width: z.string().trim().regex(measure, "Enter a number"),
 height: z.string().trim().regex(measure, "Enter a number"),
 depth: z.string().trim().regex(measure, "Enter a number"),
 weight: z.string().trim().regex(measure, "Enter a number"),
 material: z.string().trim().max(200),
 seoTitle: z.string().trim().max(120),
 seoDescription: z.string().trim().max(320),
 seoKeywords: z.string().trim().max(400),
 optionLabels: optionLabelsSchema,
  variants: z.array(variantSchema).max(40),
  productVariants: z.array(productVariantSchema).max(100).refine(rows => {
    const names = rows[0]?.options.map(o => o.title.toLowerCase()) ?? []
    const keys = new Set<string>()
    const active = names.map((_, i) => rows.some(row => Boolean(row.options[i]?.value)))
    return new Set(names).size === names.length && rows.every(row => {
      if (row.options.length !== names.length || row.options.some((o, i) => o.title.toLowerCase() !== names[i])) return false
      const values = row.options.map(o => o.value.toLowerCase())
      if (!values.some(Boolean) || values.some((v, i) => active[i] && !v)) return false
      const key = JSON.stringify(values)
      if (keys.has(key)) return false
      keys.add(key)
      return true
    })
  }, "Use unique option names and distinct, non-empty combinations."),
  relatedProductIds: z.array(z.string().trim().min(1).max(64)).max(40),
})

export type ProductFormInput = z.infer<typeof productFormSchema>

export { majorToMinor, minorToMajor } from "@/config/currency"

/** "Oak dining chair" -> "oak-dining-chair". */
export function slugifyHandle(title: string): string {
 return title
 .trim()
 .toLowerCase()
 .replace(/[^a-z0-9]+/g, "-")
 .replace(/^-+|-+$/g, "")
 .slice(0, 200)
}

/** "Color / Size" from whichever option labels are filled in. */
export function optionSummary(labels: ProductOptionLabels): string {
 return [labels.color, labels.size, labels.material, labels.style]
 .map((part) => part.trim())
 .filter(Boolean)
 .join(" / ")
}

function text(value: unknown): string {
 return typeof value === "string" ? value : ""
}

function textList(value: unknown): string[] {
 return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : []
}

function labels(value: unknown): ProductOptionLabels {
 const record = value && typeof value === "object" ? (value as Record<string, unknown>) : {}
 return {
 color: text(record.color),
 size: text(record.size),
 material: text(record.material),
 style: text(record.style),
 }
}

/** Read the JSON document back into form state. Unknown or older shapes fall back to empty. */
export function metadataFromRow(raw: Partial<ProductMetadata> | null): ProductMetadata {
 const record = raw ?? {}
 const dimensions =
 record.dimensions && typeof record.dimensions === "object"
 ? (record.dimensions as Record<string, unknown>)
 : {}
 const seo = record.seo && typeof record.seo === "object" ? (record.seo as Record<string, unknown>) : {}
 const variants = Array.isArray(record.variants)
 ? record.variants.flatMap((item) => {
 if (!item || typeof item !== "object") return []
 const member = item as Record<string, unknown>
 const handle = text(member.handle)
 if (!handle) return []
 return [{ handle, title: text(member.title), ...labels(member) }]
 })
 : []

 return {
 galleryUrls: textList(record.galleryUrls),
 videoUrl: text(record.videoUrl),
 documentUrls: textList(record.documentUrls),
 shippingNotes: text(record.shippingNotes),
 deliveryNotes: text(record.deliveryNotes),
 careNotes: text(record.careNotes),
 dimensions: {
 width: text(dimensions.width),
 height: text(dimensions.height),
 depth: text(dimensions.depth),
 weight: text(dimensions.weight),
 material: text(dimensions.material),
 },
 seo: { title: text(seo.title), description: text(seo.description), keywords: text(seo.keywords) },
 optionLabels: labels(record.optionLabels),
 variants,
 relatedProductIds: textList(record.relatedProductIds),
 }
}

export function metadataFromForm(
 values: ProductFormInput,
 existing: Partial<ProductMetadata> | null = null,
): ProductMetadata {
 return {
 galleryUrls: values.imageUrls,
 videoUrl: values.videoUrl,
 documentUrls: textList(existing?.documentUrls),
 shippingNotes: values.shippingNotes,
 deliveryNotes: values.deliveryNotes,
 careNotes: values.careNotes,
 dimensions: {
 width: values.width,
 height: values.height,
 depth: values.depth,
 weight: values.weight,
 material: values.material,
 },
 seo: {
 title: values.seoTitle,
 description: values.seoDescription,
 keywords: values.seoKeywords,
 },
 optionLabels: values.optionLabels,
 variants: values.variants,
 relatedProductIds: values.relatedProductIds,
 }
}
