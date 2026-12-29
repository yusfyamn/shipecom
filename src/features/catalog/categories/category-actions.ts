"use server"

import { revalidatePath } from "next/cache"
import { requirePermission } from "@/server/auth/permissions"
import { taxonomyStore } from "@/server/db/catalog/catalog-taxonomy"
import { categoryReads } from "@/server/db/catalog/catalog-categories"
import { adminRoutes } from "@/config/admin-routes"
import type { CategoryImportRow } from "@/features/catalog/categories/category-tree"
import type { TaxonomyResult } from "@/features/catalog/collections/actions"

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
  const name = clean(formData.get("name"))
  const handle = slugify(clean(formData.get("handle"), 80) || name)
  const description = clean(formData.get("description"), 2000) || null
  const parentId = clean(formData.get("parentId"), 80) || null
  return { name, handle, description, parentId }
}

export type CategoryActionResult = { ok: true; id: string; handle: string } | { ok: false; error: string }

export async function createCategoryAction(formData: FormData): Promise<CategoryActionResult> {
  await requirePermission("categories")
  const input = readInput(formData)
  if (!input.name || !input.handle) return { ok: false, error: "A name is required." }
  if (await taxonomyStore.categoryHandleTaken(input.handle)) return { ok: false, error: "That handle is already used." }
  const id = await taxonomyStore.createCategory(input)
  revalidatePath(adminRoutes.categories)
  return { ok: true, id, handle: input.handle }
}

export async function updateCategoryAction(id: string, formData: FormData): Promise<TaxonomyResult> {
  await requirePermission("categories")
  const input = readInput(formData)
  if (!input.name || !input.handle) return { ok: false, error: "A name is required." }
  if (input.parentId === id) return { ok: false, error: "A category cannot be its own parent." }
  if (await taxonomyStore.categoryHandleTaken(input.handle, id)) return { ok: false, error: "That handle is already used." }
  await taxonomyStore.updateCategory(id, { ...input, isActive: formData.get("isActive") === "on" })
  revalidatePath(adminRoutes.categories)
  revalidatePath(adminRoutes.categoryEdit(id))
  return { ok: true }
}

/** Moves a product into this category, or out of it when `categoryId` is null. */
export async function setProductCategoryAction(productId: string, categoryId: string | null): Promise<TaxonomyResult> {
 await requirePermission("categories")
 await taxonomyStore.setProductCategory(productId, categoryId)
 revalidatePath(adminRoutes.categories)
 if (categoryId) revalidatePath(adminRoutes.categoryEdit(categoryId))
 return { ok: true }
}

export async function setCategoryActiveAction(id: string, isActive: boolean): Promise<TaxonomyResult> {
  await requirePermission("categories")
  await taxonomyStore.setCategoryActive(id, isActive)
  revalidatePath(adminRoutes.categories)
  return { ok: true }
}

export async function deleteCategoryAction(id: string): Promise<TaxonomyResult> {
  await requirePermission("categories")
  const removed = await taxonomyStore.deleteCategory(id)
  if (!removed) return { ok: false, error: "Move its products and subcategories first." }
  revalidatePath(adminRoutes.categories)
  return { ok: true }
}

export async function bulkCategoryActiveAction(ids: string[], isActive: boolean): Promise<{ count: number }> {
  await requirePermission("categories")
  for (const id of ids) await taxonomyStore.setCategoryActive(id, isActive)
  revalidatePath(adminRoutes.categories)
  return { count: ids.length }
}

export async function bulkDeleteCategoriesAction(ids: string[]): Promise<{ deleted: number; failed: number }> {
  await requirePermission("categories")
  let deleted = 0
  for (const id of ids) {
    if (await taxonomyStore.deleteCategory(id)) deleted++
  }
  revalidatePath(adminRoutes.categories)
  return { deleted, failed: ids.length - deleted }
}

/** Creates what is missing, matched by handle; parents resolve by handle too. */
export async function importCategoriesAction(rows: CategoryImportRow[]): Promise<{ created: number; skipped: number }> {
  await requirePermission("categories")
  const existing = await categoryReads.tree()
  const idByHandle = new Map(existing.map((row) => [row.handle, row.id]))
  let created = 0
  let skipped = 0
  const pending = rows.filter((row) => {
    const handle = slugify(row.handle || row.name)
    if (!handle || idByHandle.has(handle)) {
      skipped++
      return false
    }
    return true
  })
  // Two passes so a parent listed after its child still resolves.
  for (let pass = 0; pass < 2; pass++) {
    for (const row of [...pending]) {
      const parentHandle = row.parentHandle ? slugify(row.parentHandle) : null
      const parentId = parentHandle ? idByHandle.get(parentHandle) : null
      if (parentHandle && !parentId && pass === 0) continue
      const handle = slugify(row.handle || row.name)
      const id = await taxonomyStore.createCategory({ name: row.name, handle, description: null, parentId: parentId ?? null })
      idByHandle.set(handle, id)
      pending.splice(pending.indexOf(row), 1)
      created++
    }
  }
  revalidatePath(adminRoutes.categories)
  return { created, skipped }
}
