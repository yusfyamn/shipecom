import { test } from "node:test"
import assert from "node:assert/strict"
import { variantOptions } from "@/server/db/catalog/variant-options"
import { productFormSchema } from "@/features/catalog/products/product-form-model"

const schema = productFormSchema.shape.productVariants
const row = (value: string) => ({
  id: "", price: "12.50", stock: "8",
  options: [{ title: "Origin", value: "Huila" }, { title: "Grind", value }],
})

test("custom option names survive validation and old variants stay readable", () => {
  assert.equal(schema.parse([row("Fine"), row("Coarse")])[0].options[1].title, "Grind")
  assert.equal(variantOptions(null, { id: "old", size: "S" })[0].value, "S")
})
test("rejects duplicate variants, partial rows and duplicate option names", () => {
  assert.equal(schema.safeParse([row("Fine"), row("fine ")]).success, false)
  assert.equal(schema.safeParse([row("Fine"), row("")]).success, false)
  const duplicate = row("Fine")
  duplicate.options[1].title = "Origin"
  assert.equal(schema.safeParse([duplicate]).success, false)
})
