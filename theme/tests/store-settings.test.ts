import assert from "node:assert/strict"
import { test } from "node:test"
import { resolveStore } from "../src/lib/settings"
import { STORE, activeStore, setActiveStore } from "../src/lib/store"

test("panel settings override the brand, currency and shipping without mutating defaults", (t) => {
  t.after(() => setActiveStore(STORE))
  const store = resolveStore({ name: "Luma", currency: "EUR", shippingAmountMinor: 450, shippingDetail: "Ships tomorrow" })
  assert.equal(store.name, "Luma")
  assert.equal(store.currency, "EUR")
  assert.equal(store.shippingAmountMinor, 450)
  assert.equal(store.policies.shippingDetail, "Ships tomorrow")
  assert.equal(activeStore, store)
  assert.equal(resolveStore(null).shippingAmountMinor, 0)
  assert.equal(resolveStore({ shippingAmountMinor: -1 }).shippingAmountMinor, 0)
})
