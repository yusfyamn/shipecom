import { check, integer, pgTable, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core"
import { sql } from "drizzle-orm"

/**
 * A discount. Status is only "active" or "disabled"; scheduled and expired are
 * derived from the date window, never stored. One campaign applies per cart.
 */
export const campaigns = pgTable(
 "campaigns",
 {
 id: text("id").primaryKey(),
 code: text("code").notNull(),
 name: text("name"),
 status: text("status").notNull(),
 application: text("application").notNull(),
 method: text("method").notNull(),
 value: integer("value").notNull(),
  /** Cart merchandise must reach this (minor units) before the campaign applies.
   * For "amount_off" it is the spend that earns one tier of the discount. */
  minSubtotalMinor: integer("min_subtotal_minor"),
  /** The cart must reach this (minor units) before the campaign applies at all.
   * Distinct from min_subtotal_minor, which "amount_off" uses as its tier size. */
  requirementMinor: integer("requirement_minor"),
  /** Units the customer must buy to earn the deal. Only used by "buy_x_get_y". */
  buyQuantity: integer("buy_quantity"),
  /** Units given free once the buy quantity is reached. Only used by "buy_x_get_y". */
  getQuantity: integer("get_quantity"),
 /** "order" discounts the whole cart, "products" and "collection" only matching lines. */
 scope: text("scope").notNull().default("order"),
 /** Comma-separated product ids when scope is "products", a collection id when "collection". */
 scopeId: text("scope_id"),
 usageCount: integer("usage_count").notNull().default(0),
 usageLimit: integer("usage_limit"),
 startsAt: timestamp("starts_at", { withTimezone: true, mode: "string" }),
 endsAt: timestamp("ends_at", { withTimezone: true, mode: "string" }),
 createdAt: timestamp("created_at", { withTimezone: true, mode: "string" }).notNull(),
 },
 (t) => [
 uniqueIndex("campaigns_code_unique").on(t.code),
 check("campaigns_status_check", sql`${t.status} in ('active', 'scheduled', 'expired', 'disabled')`),
 check("campaigns_application_check", sql`${t.application} in ('code', 'automatic')`),
  check("campaigns_method_check", sql`${t.method} in ('percent', 'fixed', 'amount_off', 'buy_x_get_y')`),
 check("campaigns_scope_check", sql`${t.scope} in ('order', 'products', 'collection')`),
 ],
)
