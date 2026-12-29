"use server"

import { revalidatePath } from "next/cache"
import { adminRoutes } from "@/config/admin-routes"
import { requirePermission } from "@/server/auth/permissions"
import { catalogStore, type ProductInput, type ProductSearchHit } from "@/server/db/catalog/catalog-store"
import { getStoreCurrencyCode } from "@/server/db/store-settings"
import {
 majorToMinor,
 metadataFromForm,
 productFormSchema,
 type ProductFormInput,
 type ProductMetadata,
} from "@/features/catalog/products/product-form-model"

function toInput(values: ProductFormInput, currency: string, existing: ProductMetadata | null = null): ProductInput {
 const money = (value: string) => majorToMinor(value, currency)
 return {
 title: values.title,
 handle: values.handle,
 status: values.status,
 sku: values.sku || null,
 barcode: values.barcode || null,
 description: values.description,
 shortDescription: values.shortDescription,
 brand: values.brand,
 priceAmountMinor: money(values.price),
 compareAtAmountMinor: values.compareAt ? money(values.compareAt) : null,
 stockQuantity: Number(values.stock),
 categoryId: values.categoryId || null,
    collectionId: values.collectionId || null,
    metadata: metadataFromForm(values, existing),
    variants: values.productVariants.map((variant) => ({
      id: variant.id,
      options: variant.options,
      priceAmountMinor: variant.price ? money(variant.price) : null,
      stockQuantity: Number(variant.stock),
    })),
  }
}

function invalid(error: Record<string, string[] | undefined>) {
 const fields: Record<string, string> = {}
 for (const [key, messages] of Object.entries(error)) {
 if (messages?.[0]) fields[key] = messages[0]
 }
 return { ok: false as const, fields }
}

export async function createProductAction(raw: unknown) {
 await requirePermission("products")
 const parsed = productFormSchema.safeParse(raw)
 if (!parsed.success) return invalid(parsed.error.flatten().fieldErrors)

 const id = await catalogStore.createProduct(toInput(parsed.data, await getStoreCurrencyCode()))
 revalidatePath(adminRoutes.products)
 return { ok: true as const, id }
}

export async function updateProductAction(id: string, raw: unknown) {
 await requirePermission("products")
 const parsed = productFormSchema.safeParse(raw)
 if (!parsed.success) return invalid(parsed.error.flatten().fieldErrors)

 const current = await catalogStore.product(id)
 const saved = await catalogStore.updateProduct(id, toInput(parsed.data, await getStoreCurrencyCode(), current?.metadata ?? null))
 if (!saved) return { ok: false as const, fields: {}, missing: true as const }
 revalidatePath(adminRoutes.products)
 revalidatePath(adminRoutes.productEdit(id))
 return { ok: true as const, id }
}

export async function setProductStatusAction(id: string, status: "published" | "draft") {
 await requirePermission("products")
 const saved = await catalogStore.setProductStatus(id, status)
 if (!saved) return { ok: false as const }
 revalidatePath(adminRoutes.products)
 return { ok: true as const }
}

export async function archiveProductsAction(ids: string[]) {
 await requirePermission("products")
 const count = await catalogStore.archiveProducts(ids)
 revalidatePath(adminRoutes.products)
 return { ok: true as const, count }
}

export async function archiveProductAction(id: string) {
 await requirePermission("products")
 const archived = await catalogStore.archiveProduct(id)
 if (!archived) return { ok: false as const }
 revalidatePath(adminRoutes.products)
 return { ok: true as const }
}

export async function searchProductsAction(
 q: string,
 excludeId?: string,
): Promise<ProductSearchHit[]> {
 await requirePermission("products")
 return catalogStore.searchProducts(q, excludeId)
}
