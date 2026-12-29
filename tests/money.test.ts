/**
 * Unit tests for the money math a store cannot get wrong.
 *
 * Everything is integer minor units (cents) end to end; these tests pin the
 * pure functions behind checkout so a refactor cannot silently change what
 * a customer is charged. DB-backed flows (order creation, promo lookup) are
 * covered by `npm run smoke` in CI instead.
 *
 * Run: npm run test
 */
import assert from "node:assert/strict"
import { describe, it } from "node:test"
import {
 amountOffFor,
 buyXGetYFor,
 discountFor,
 merchandiseTotalMinor,
 type PromoLine,
} from "@/server/db/storefront/storefront-pricing"
import { orderTotalMinor } from "@/server/db/storefront/storefront-checkout"
import { majorToMinor, minorToMajor } from "@/features/catalog/products/product-form-model"
import { majorToMinor as toMinor, minorToMajor as toMajor } from "@/config/currency"

const line = (unitPriceMinor: number, quantity: number): PromoLine => ({
  productId: "p",
  variantId: "v",
  unitPriceMinor,
  quantity,
})

describe("discountFor", () => {
  it("percent takes a rounded share of the base", () => {
    assert.equal(discountFor("percent", 10, 10_800), 1_080)
    assert.equal(discountFor("percent", 33, 999), 330) // 329.67 → 330
  })

  it("fixed takes the amount as-is", () => {
    assert.equal(discountFor("fixed", 500, 10_800), 500)
  })

  it("never exceeds the base", () => {
    assert.equal(discountFor("percent", 150, 1_000), 1_000)
    assert.equal(discountFor("fixed", 99_999, 1_000), 1_000)
  })

  it("is zero for non-positive value or base", () => {
    assert.equal(discountFor("percent", 0, 1_000), 0)
    assert.equal(discountFor("percent", -10, 1_000), 0)
    assert.equal(discountFor("fixed", 500, 0), 0)
    assert.equal(discountFor("fixed", 500, -100), 0)
  })
})

describe("amountOffFor", () => {
 it("repeats once per full tier the merchandise covers", () => {
 // $20 off per $100 spent on $250 of goods is $40 off.
 assert.equal(amountOffFor(2_000, 10_000, 25_000), 4_000)
 assert.equal(amountOffFor(2_000, 10_000, 10_000), 2_000)
 })

 it("gives nothing until the first tier is reached", () => {
 assert.equal(amountOffFor(2_000, 10_000, 9_999), 0)
 })

 it("never exceeds the base", () => {
 assert.equal(amountOffFor(6_000, 10_000, 10_000), 6_000)
 assert.equal(amountOffFor(6_000, 5_000, 10_000), 10_000)
 })

 it("is zero for non-positive inputs", () => {
 assert.equal(amountOffFor(0, 10_000, 25_000), 0)
 assert.equal(amountOffFor(2_000, 0, 25_000), 0)
 assert.equal(amountOffFor(2_000, 10_000, 0), 0)
 assert.equal(amountOffFor(-1, 10_000, 25_000), 0)
 })
})

describe("buyXGetYFor", () => {
 it("frees the cheapest units and repeats per full group", () => {
 // Buy 2 get 1 on six units frees the two cheapest.
 const lines = [line(3_000, 2), line(1_000, 2), line(2_000, 2)]
 assert.equal(buyXGetYFor(lines, 2, 1), 2_000)
 })

 it("gives nothing for an incomplete group", () => {
 assert.equal(buyXGetYFor([line(1_000, 2)], 2, 1), 0)
 })

 it("ignores negative prices and quantities", () => {
 assert.equal(buyXGetYFor([line(-500, 5), line(1_000, -3)], 1, 1), 0)
 })

 it("is zero for non-positive buy or free counts", () => {
 assert.equal(buyXGetYFor([line(1_000, 4)], 0, 1), 0)
 assert.equal(buyXGetYFor([line(1_000, 4)], 2, 0), 0)
 })
})

describe("merchandiseTotalMinor", () => {
  it("sums unit price × quantity", () => {
    assert.equal(merchandiseTotalMinor([line(5_400, 2)]), 10_800)
    assert.equal(merchandiseTotalMinor([line(5_400, 2), line(1_250, 3), line(99, 1)]), 14_649)
  })

  it("is zero for an empty cart", () => {
    assert.equal(merchandiseTotalMinor([]), 0)
  })

  it("treats negative prices and quantities as zero, never negative", () => {
    assert.equal(merchandiseTotalMinor([line(-500, 2), line(500, -1)]), 0)
  })

  it("stays an integer for integer inputs", () => {
    const total = merchandiseTotalMinor([line(3_333, 3)])
    assert.equal(total, 9_999)
    assert.ok(Number.isInteger(total))
  })
})

describe("orderTotalMinor", () => {
 it("is merchandise − discount", () => {
 assert.equal(orderTotalMinor(10_800, 1_080), 9_720)
 assert.equal(orderTotalMinor(10_800, 0), 10_800)
 })

 it("never goes below zero", () => {
 assert.equal(orderTotalMinor(1_000, 1_500), 0)
 assert.equal(orderTotalMinor(0, 0), 0)
 })

 it("a full discount charges nothing", () => {
 assert.equal(orderTotalMinor(2_500, 2_500), 0)
 })

 it("adds the flat shipping fee on top, and still charges it when the goods are free", () => {
 assert.equal(orderTotalMinor(10_800, 1_080, 500), 10_220)
 assert.equal(orderTotalMinor(2_500, 2_500, 500), 500)
 assert.equal(orderTotalMinor(1_000, 1_500, 500), 500)
 assert.equal(orderTotalMinor(1_000, 0, 0), 1_000)
 })

 it("ignores a negative shipping fee", () => {
 assert.equal(orderTotalMinor(1_000, 0, -500), 1_000)
 })
})

/** Mirrors the amount conversion in `applyProductPrices`: a typed dollar amount
 * becomes minor units, and a negative fixed adjustment can zero a price but
 * not push it below. */
function bulkPriceMinor(mode: "percent" | "fixed" | "set", value: number, currentMinor: number): number {
 const amountMinor = Math.round(value * 100)
 if (mode === "set") return Math.max(0, amountMinor)
 if (mode === "percent") return Math.max(0, Math.round(currentMinor * (1 + value / 100)))
 return Math.max(0, currentMinor + amountMinor)
}

describe("bulk price edits", () => {
 it("stores a typed dollar amount as cents", () => {
 assert.equal(bulkPriceMinor("set", 25, 4_800), 2_500)
 assert.equal(bulkPriceMinor("set", 19.99, 4_800), 1_999)
 })

 it("adds and subtracts dollars, never the cent count", () => {
 assert.equal(bulkPriceMinor("fixed", 10, 2_500), 3_500)
 assert.equal(bulkPriceMinor("fixed", -10, 2_500), 1_500)
 assert.equal(bulkPriceMinor("fixed", -40, 2_500), 0)
 })

 it("applies a percent to the cent column", () => {
 assert.equal(bulkPriceMinor("percent", 10, 2_500), 2_750)
 assert.equal(bulkPriceMinor("percent", -50, 2_500), 1_250)
 })
})

describe("major/minor conversion (product form)", () => {
  it("majorToMinor rounds to the nearest cent", () => {
    assert.equal(majorToMinor("54"), 5_400)
    assert.equal(majorToMinor("54.00"), 5_400)
    assert.equal(majorToMinor("19.99"), 1_999)
    assert.equal(majorToMinor("0.01"), 1)
  })

  it("minorToMajor formats without a trailing .00", () => {
    assert.equal(minorToMajor(5_400), "54")
    assert.equal(minorToMajor(1_999), "19.99")
    assert.equal(minorToMajor(50), "0.50")
    assert.equal(minorToMajor(0), "0")
  })

 it("round-trips typical prices", () => {
 for (const cents of [1, 99, 100, 1_999, 10_800, 123_456]) {
 assert.equal(majorToMinor(minorToMajor(cents)), cents)
 }
 })
})

describe("currency minor units", () => {
 it("keeps cents for a two-decimal currency", () => {
 assert.equal(toMinor("19.99", "eur"), 1_999)
 assert.equal(toMajor(1_999, "try"), "19.99")
 })

 it("treats a zero-decimal currency as whole units", () => {
 assert.equal(toMinor("1500", "jpy"), 1_500)
 assert.equal(toMinor("1500.6", "krw"), 1_501)
 assert.equal(toMajor(1_500, "jpy"), "1500")
 })

 it("falls back to cents for an unknown currency", () => {
 assert.equal(toMinor("2.5", "zzz"), 250)
 })
})
