"use server"

import { revalidatePath } from "next/cache"
import { adminRoutes } from "@/config/admin-routes"
import { requirePermission } from "@/server/auth/permissions"
import { catalogStore } from "@/server/db/catalog/catalog-store"
import {
 applyProductBarcodes,
 applyProductPrices,
 applyProductStock,
 queryProductsForExport,
 deleteProductIds,
 setProductStatuses,
 upsertProducts,
} from "@/server/db/catalog/catalog-products-bulk"
import { csvToProducts, productsToCsv } from "@/features/catalog/products/product-transfer"
import { getStoreCurrencyCode } from "@/server/db/store-settings"

export async function exportProductsCsv(ids: string[]) {
 await requirePermission("products")
 const rows = await queryProductsForExport(ids.length > 0 ? ids : undefined)
 return productsToCsv(rows, await getStoreCurrencyCode())
}

export async function importProductsCsv(csv: string) {
 await requirePermission("products")
 const parsed = csvToProducts(csv, await getStoreCurrencyCode())
 if (parsed.length === 0) return { ok: false as const, created: 0, updated: 0 }

 const categories = await catalogStore.categoryOptions()
 const categoryId = (name: string) =>
 categories.find((category) => category.name.toLowerCase() === name.toLowerCase())?.id ?? null
 const rows = parsed.map(({ row, categoryName }) => ({
 ...row,
 categoryId: categoryName ? categoryId(categoryName) : null,
 }))

 const result = await upsertProducts(rows)
 revalidatePath(adminRoutes.products)
 return { ok: true as const, ...result }
}

export async function bulkProductPriceAction(
 ids: string[],
 target: "sale" | "compare",
 mode: "percent" | "fixed" | "set",
 value: number,
) {
 await requirePermission("products")
 const count = await applyProductPrices(ids, target, mode, value)
 revalidatePath(adminRoutes.products)
 return { ok: true as const, count }
}

export async function bulkProductStockAction(ids: string[], mode: "fixed" | "set", value: number) {
 await requirePermission("products")
 const count = await applyProductStock(ids, mode, value)
 revalidatePath(adminRoutes.products)
 return { ok: true as const, count }
}

export async function bulkProductBarcodeAction(updates: { id: string; barcode: string }[]) {
 await requirePermission("products")
 const count = await applyProductBarcodes(updates)
 revalidatePath(adminRoutes.products)
 return { ok: true as const, count }
}

export async function deleteProductsAction(ids: string[]) {
 await requirePermission("products")
 const count = await deleteProductIds(ids)
 revalidatePath(adminRoutes.products)
 return { ok: true as const, count }
}

export async function bulkProductStatusAction(ids: string[], status: "published" | "draft") {
 await requirePermission("products")
 const count = await setProductStatuses(ids, status)
 revalidatePath(adminRoutes.products)
 return { ok: true as const, count }
}
