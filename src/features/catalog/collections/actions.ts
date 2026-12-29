"use server"

import { revalidatePath } from "next/cache"
import { adminRoutes } from "@/config/admin-routes"
import { requirePermission } from "@/server/auth/permissions"
import { taxonomyStore } from "@/server/db/catalog/catalog-taxonomy"

export type TaxonomyResult = { ok: true } | { ok: false; error: string }
export type CollectionActionResult = { ok: true; id: string } | { ok: false; error: string }

function slugify(value: string): string {
 return value
 .toLowerCase()
 .trim()
 .replace(/[^a-z0-9]+/g, "-")
 .replace(/^-+|-+$/g, "")
}

function clean(value: FormDataEntryValue | null, max = 120): string {
 return typeof value === "string" ? value.trim().slice(0, max) : ""
}

function readInput(formData: FormData) {
 const title = clean(formData.get("title"))
 const handle = slugify(clean(formData.get("handle"), 80) || title)
 return { title, handle }
}

function revalidateCollections(id?: string) {
 revalidatePath(adminRoutes.collections)
 if (id) revalidatePath(adminRoutes.collectionEdit(id))
}

export async function createCollectionAction(formData: FormData): Promise<CollectionActionResult> {
 await requirePermission("collections")
 const input = readInput(formData)
 if (!input.title || !input.handle) return { ok: false, error: "A title is required." }
 if (await taxonomyStore.collectionHandleTaken(input.handle)) return { ok: false, error: "That handle is already used." }
 const id = await taxonomyStore.createCollection(input)
 revalidateCollections()
 return { ok: true, id }
}

export async function updateCollectionAction(id: string, formData: FormData): Promise<TaxonomyResult> {
 await requirePermission("collections")
 const input = readInput(formData)
 if (!input.title || !input.handle) return { ok: false, error: "A title is required." }
 if (await taxonomyStore.collectionHandleTaken(input.handle, id)) return { ok: false, error: "That handle is already used." }
 await taxonomyStore.updateCollection(id, { ...input, isActive: formData.get("isActive") === "on" })
 revalidateCollections(id)
 return { ok: true }
}

export async function setCollectionActiveAction(id: string, isActive: boolean): Promise<TaxonomyResult> {
 await requirePermission("collections")
 await taxonomyStore.setCollectionActive(id, isActive)
 revalidateCollections(id)
 return { ok: true }
}

export async function bulkCollectionActiveAction(ids: string[], isActive: boolean): Promise<{ count: number }> {
 await requirePermission("collections")
 for (const id of ids) await taxonomyStore.setCollectionActive(id, isActive)
 revalidateCollections()
 return { count: ids.length }
}

export async function deleteCollectionAction(id: string): Promise<TaxonomyResult> {
 await requirePermission("collections")
 await taxonomyStore.deleteCollection(id)
 revalidateCollections()
 return { ok: true }
}

export async function bulkDeleteCollectionsAction(ids: string[]): Promise<{ deleted: number }> {
 await requirePermission("collections")
 for (const id of ids) await taxonomyStore.deleteCollection(id)
 revalidateCollections()
 return { deleted: ids.length }
}

/** Replaces the whole membership. Products not listed are unlinked. */
export async function setCollectionProductsAction(id: string, productIds: string[]): Promise<TaxonomyResult> {
 await requirePermission("collections")
 await taxonomyStore.setCollectionProducts(id, productIds)
 revalidateCollections(id)
 return { ok: true }
}
