import { and, desc, eq, inArray, isNull, sql } from "drizzle-orm"
import { majorToMinor } from "@/config/currency"
import { getDb } from "@/server/db/drizzle"
import { getStoreCurrencyCode } from "@/server/db/store-settings"
import { categories, productVariants, products } from "@/server/db/schema"

/** One spreadsheet row. Amounts are minor units; the CSV layer turns them into decimals. */
export type ProductTransferRow = {
 id: string
 title: string
 handle: string
 status: string
 sku: string | null
 barcode: string | null
 priceAmountMinor: number
 compareAtAmountMinor: number | null
 stockQuantity: number
 brand: string
 categoryName: string | null
 description: string
}

export type ProductTransferInput = Omit<ProductTransferRow, "id" | "categoryName"> & {
 categoryId: string | null
}

function newProductId(): string {
 return `prod_${crypto.randomUUID().replace(/-/g, "").slice(0, 12)}`
}

export function queryProductsForExport(ids?: string[]) {
 const db = getDb()
 const categoryName = sql<string | null>`(select ${categories.name} from ${categories} where ${categories.id} = ${products.categoryId})`
 return db
 .select({
 id: products.id,
 title: products.title,
 handle: products.handle,
 status: products.status,
 sku: products.sku,
 barcode: products.barcode,
 priceAmountMinor: products.priceAmountMinor,
 compareAtAmountMinor: products.compareAtAmountMinor,
 stockQuantity: products.stockQuantity,
 brand: products.brand,
 categoryName,
 description: products.description,
 })
 .from(products)
 .where(ids?.length ? inArray(products.id, ids) : undefined)
 .orderBy(desc(products.updatedAt))
}

/**
 * Sale or list price. "set" replaces it; the other modes move it by a percent
 * or an amount. `value` is a percent, or a major-unit amount that is converted
 * to the store currency's minor units here so the column is never written in
 * major units.
 */
export async function applyProductPrices(
 ids: string[],
 target: "sale" | "compare",
 mode: "percent" | "fixed" | "set",
 value: number,
) {
 if (ids.length === 0) return 0
 const db = getDb()
 const column = target === "sale" ? products.priceAmountMinor : products.compareAtAmountMinor
 const amountMinor = majorToMinor(String(value), await getStoreCurrencyCode())
 const next =
 mode === "set"
 ? Math.max(0, amountMinor)
 : mode === "percent"
 ? sql`greatest(0, round(coalesce(${column}, 0) * ${1 + value / 100}))::int`
 : sql`greatest(0, coalesce(${column}, 0) + ${amountMinor})::int`
 const rows = await db
 .update(products)
 .set({ [target === "sale" ? "priceAmountMinor" : "compareAtAmountMinor"]: next, updatedAt: new Date().toISOString() })
 .where(and(inArray(products.id, ids), isNull(products.archivedAt)))
 .returning({ id: products.id })
 return rows.length
}

/**
 * "set" replaces the stock; "fixed" adds to it. Never goes below zero.
 * A product with variants takes its stock from them, so it is left alone here.
 */
export async function applyProductStock(ids: string[], mode: "fixed" | "set", value: number) {
 if (ids.length === 0) return 0
 const db = getDb()
 const next =
 mode === "set"
 ? Math.max(0, Math.round(value))
 : sql`greatest(0, ${products.stockQuantity} + ${Math.round(value)})::int`
 const hasVariants = sql`exists (select 1 from product_variants where product_id = ${products.id})`
 const rows = await db
 .update(products)
 .set({ stockQuantity: next, updatedAt: new Date().toISOString() })
 .where(and(inArray(products.id, ids), isNull(products.archivedAt), sql`not ${hasVariants}`))
 .returning({ id: products.id })
 return rows.length
}

export async function applyProductBarcodes(updates: { id: string; barcode: string }[]) {
 const db = getDb()
 const at = new Date().toISOString()
 let count = 0
 for (const update of updates) {
 const rows = await db
 .update(products)
 .set({ barcode: update.barcode, updatedAt: at })
 .where(and(eq(products.id, update.id), isNull(products.archivedAt)))
 .returning({ id: products.id })
 count += rows.length
 }
 return count
}

/** Permanent. Collection links cascade; reviews keep their text and lose the product link. */
export async function deleteProductIds(ids: string[]) {
 if (ids.length === 0) return 0
 const db = getDb()
 const rows = await db.delete(products).where(inArray(products.id, ids)).returning({ id: products.id })
 return rows.length
}

export async function setProductStatuses(ids: string[], status: "published" | "draft") {
 if (ids.length === 0) return 0
 const db = getDb()
 const rows = await db
 .update(products)
 .set({ status, updatedAt: new Date().toISOString() })
 .where(and(inArray(products.id, ids), isNull(products.archivedAt)))
 .returning({ id: products.id })
 return rows.length
}

/** Match on handle: an existing product is updated, a new handle creates one. */
export async function upsertProducts(rows: ProductTransferInput[]) {
 const db = getDb()
 const at = new Date().toISOString()
 let created = 0
 let updated = 0
 for (const row of rows) {
 const [existing] = await db
 .select({ id: products.id })
 .from(products)
 .where(eq(products.handle, row.handle))
 .limit(1)
 if (existing) {
 // Variants own the stock of a product that has them. The column in the file
 // would overwrite their sum, so it is kept as it is.
 const [variant] = await db
 .select({ id: productVariants.id })
 .from(productVariants)
 .where(eq(productVariants.productId, existing.id))
 .limit(1)
 const { stockQuantity, ...withoutStock } = row
 await db
 .update(products)
 .set({ ...(variant ? withoutStock : { ...withoutStock, stockQuantity }), updatedAt: at })
 .where(eq(products.id, existing.id))
 updated += 1
 } else {
 await db.insert(products).values({ id: newProductId(), ...row, createdAt: at, updatedAt: at })
 created += 1
 }
 }
 return { created, updated }
}
