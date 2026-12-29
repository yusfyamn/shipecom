import assert from "node:assert/strict"
import { test } from "node:test"
import { eq } from "drizzle-orm"
import { closeDb, getDb } from "./database"
import { catalogStore, type ProductInput } from "@/server/db/catalog/catalog-store"
import { products } from "@/server/db/schema"
import { getStoreProduct } from "@/server/db/storefront/storefront-catalog"
import { emptyProductForm, metadataFromForm } from "@/features/catalog/products/product-form-model"

test("saving and renaming custom options preserves IDs, stock and prices", async t => {
  const input: ProductInput = {
    title: "Test", handle: "custom-" + crypto.randomUUID(), status: "published", sku: null,
    barcode: null, description: "", shortDescription: "", brand: "", priceAmountMinor: 500,
    compareAtAmountMinor: null, stockQuantity: 0, categoryId: null, collectionId: null,
    metadata: metadataFromForm(emptyProductForm),
    variants: ["Fine", "Coarse"].map((value, i) => ({
      id: "", options: [{ title: "Grind", value }], priceAmountMinor: i ? 700 : null, stockQuantity: i + 2,
    })),
  }
  const id = await catalogStore.createProduct(input)
  t.after(async () => {
    try { await getDb().delete(products).where(eq(products.id, id)) } finally { await closeDb() }
  })
  const before = await getStoreProduct(input.handle)
  assert.ok(before)
  input.variants.forEach((v, i) => {
    v.id = before.variants[i].id
    v.options[0].title = "Öğütme"
  })
  await catalogStore.updateProduct(id, input)
  const current = await getStoreProduct(input.handle)
  assert.ok(current)
  assert.deepEqual(current.variants.map(v => v.id), before.variants.map(v => v.id))
  assert.deepEqual(current.variants.map(v => v.prices[0].amount), [500, 700])
  assert.deepEqual(current.variants.map(v => v.inventory_quantity), [2, 3])
  assert.deepEqual(current.variants[1].options, [{ option: { title: "Öğütme" }, value: "Coarse" }])
  assert.equal((await catalogStore.product(id))?.stockQuantity, 5)
})
