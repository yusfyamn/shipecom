import { test } from "node:test"
import assert from "node:assert/strict"
import { catalogSchema, quoteSchema } from "../src/lib/contracts"

const price = { id: "v", amount: 2400, currency_code: "usd" }
const variant = { id: "v", title: "Small", prices: [price], options: [], sku: null, inventory_quantity: 2 }
const item = {
  id: "p", title: "Hat", handle: "hat", description: null, shortDescription: null,
  images: [], variants: [variant], categories: [], thumbnail: null, collectionHandles: [],
  seoTitle: null, seoDescription: null,
}
const page = { items: [item], count: 1, page: 1, limit: 10 }

test("valid catalog and genuinely empty page are distinct from a malformed response", () => {
  assert.equal(catalogSchema.parse(page).items.length, 1)
  assert.deepEqual(catalogSchema.parse({ ...page, items: [], count: 0 }).items, [])
  assert.equal(catalogSchema.safeParse({}).success, false)
})
test("bad prices, currencies and stock fail at the consumer boundary", () => {
  for (const change of [{ prices: [] }, { inventory_quantity: -1 }, { inventory_quantity: undefined },
    ...[{ amount: 4.5 }, { amount: "24" }, { amount: undefined }, { currency_code: "US" }]
      .map(fields => ({ prices: [{ ...price, ...fields }] }))]) {
    const result = catalogSchema.safeParse({ ...page, items: [{ ...item, variants: [{ ...variant, ...change }] }] })
    assert.equal(result.success, false)
  }
  assert.equal(quoteSchema.safeParse({ prices: { v: { productId: "p", priceAmount: -10 } } }).success, false)
})
