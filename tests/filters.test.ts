/**
 * The list filters are read straight from the URL. A bad value has to fall back
 * to the default instead of reaching the query, otherwise one malformed link
 * breaks the page. No database: this is pure parsing.
 */
import assert from "node:assert/strict"
import { describe, it } from "node:test"
import {
  adminOrdersFiltersToHref,
  parseAdminOrdersSearchParams,
} from "@/features/orders/filters"

describe("parseAdminOrdersSearchParams", () => {
 it("drops values the list does not understand", () => {
 const filters = parseAdminOrdersSearchParams({
 status: "nonsense,pending",
 page: "-5",
 amountMin: "abc",
 amountMax: "12",
 customerType: "wholesale",
 scope: "sideways",
 sortBy: "nope",
 })
 // Only the real status survives, and it keeps the canonical order.
 assert.equal(filters.status, "pending")
 assert.equal(filters.page, 1)
 assert.equal(filters.amountMin, "")
 assert.equal(filters.amountMax, "12")
 assert.equal(filters.customerType, "all")
 assert.equal(filters.scope, "active")
 assert.equal(filters.sortBy, "createdAt")
 })

 it("keeps a well formed link as it is", () => {
 const filters = parseAdminOrdersSearchParams({
 status: "shipped,pending",
 page: "3",
 scope: "archived",
 customerType: "corporate",
 })
 assert.equal(filters.status, "pending,shipped")
 assert.equal(filters.page, 3)
 assert.equal(filters.scope, "archived")
 assert.equal(filters.customerType, "corporate")
 })

 it("puts only distinct, valid statuses into a canonical shareable link", () => {
  const filters = parseAdminOrdersSearchParams({
   status: "shipped,not-a-status,pending,shipped",
  })

  assert.equal(adminOrdersFiltersToHref(filters), "/orders?status=pending%2Cshipped")
 })
})
