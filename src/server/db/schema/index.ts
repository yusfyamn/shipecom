import { sql } from "drizzle-orm"
import type { CartItem, OrderEventPayload, OrderMetadata, ProductMetadata } from "./metadata"
import {
 boolean,
 check,
 index,
 integer,
 jsonb,
 pgSequence,
 pgTable,
 text,
 timestamp,
 uniqueIndex,
} from "drizzle-orm/pg-core"

/**
 * The next order number. `nextval` is atomic, so two checkouts at the same
 * moment cannot take the same number the way `max(display_id) + 1` could.
 * Starts at 1000: seeded demo orders use 1001 and up, and the sequence is
 * moved past them when demo data is loaded.
 */
export const orderDisplaySeq = pgSequence("order_display_seq", { startWith: 1000, increment: 1 })

/** Checkout and a hand-entered sale write `order_items.unit_amount_minor`. A discount and the shipping fee live on the order, so line sums do not equal `orders.total_amount_minor`. */

export const customers = pgTable(
  "customers",
  {
    id: text("id").primaryKey(),
    email: text("email"),
    firstName: text("first_name"),
    lastName: text("last_name"),
    phone: text("phone"),
 hasPassword: boolean("has_password").notNull().default(false),
 /** scrypt hash. Null until the customer sets a password. */
 passwordHash: text("password_hash"),
 marketingOptIn: boolean("marketing_opt_in").notNull().default(false),
    archivedAt: timestamp("archived_at", { withTimezone: true, mode: "string" }),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "string" }).notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: "string" }).notNull(),
  },
  // One person per address. `Ada@` and `ada@` are the same inbox.
  (t) => [uniqueIndex("customers_email_unique").on(sql`lower(${t.email})`)],
)

/** Saved delivery addresses. */
export const customerAddresses = pgTable(
 "customer_addresses",
 {
 id: text("id").primaryKey(),
 customerId: text("customer_id")
 .notNull()
 .references(() => customers.id),
 firstName: text("first_name").notNull(),
 lastName: text("last_name").notNull(),
 phone: text("phone"),
 countryCode: text("country_code").notNull().default("US"),
 city: text("city").notNull(),
 province: text("province"),
 postalCode: text("postal_code"),
 address1: text("address_1").notNull(),
 address2: text("address_2"),
 isDefaultShipping: boolean("is_default_shipping").notNull().default(false),
 createdAt: timestamp("created_at", { withTimezone: true, mode: "string" }).notNull(),
 updatedAt: timestamp("updated_at", { withTimezone: true, mode: "string" }).notNull(),
 },
 (t) => [index("customer_addresses_customer_idx").on(t.customerId)],
)

/** Storefront sessions. The column holds the sha256 of the cookie, never the cookie itself. */
export const customerSessions = pgTable(
 "customer_sessions",
 {
 token: text("token").primaryKey(),
 customerId: text("customer_id")
 .notNull()
 .references(() => customers.id),
 expiresAt: timestamp("expires_at", { withTimezone: true, mode: "string" }).notNull(),
 createdAt: timestamp("created_at", { withTimezone: true, mode: "string" }).notNull(),
 },
 (t) => [index("customer_sessions_customer_idx").on(t.customerId)],
)

/**
 * List-row ids hidden from the active customers list when archived, and only
 * the ones that have no `customers` row: a plain email, or a `guest:*` key.
 * A `cust_*` id is archived on `customers.archived_at` instead, and the check
 * below refuses it here so the two stores can never both record one id.
 */
export const customerArchives = pgTable(
 "customer_archives",
 {
 aggregateId: text("aggregate_id").primaryKey(),
 archivedAt: timestamp("archived_at", { withTimezone: true, mode: "string" }).notNull(),
 },
 (t) => [
 check("customer_archives_not_customer_check", sql`${t.aggregateId} not like 'cust\\_%'`),
 ],
)

export const orders = pgTable("orders", {
  id: text("id").primaryKey(),
  displayId: integer("display_id").notNull().unique().default(sql`nextval('order_display_seq')`),
  customerId: text("customer_id").references(() => customers.id),
  customerName: text("customer_name").notNull(),
  customerEmail: text("customer_email").notNull().default(""),
  customerType: text("customer_type").$type<"individual" | "corporate" | null>(),
  status: text("status").notNull(),
  paymentStatus: text("payment_status").notNull(),
  currencyCode: text("currency_code").notNull().default("usd"),
  totalAmountMinor: integer("total_amount_minor").notNull(),
  itemCount: integer("item_count").notNull(),
  shippingLabel: text("shipping_label").notNull().default(""),
  trackingNumber: text("tracking_number"),
  cargoCompany: text("cargo_company"),
  archivedAt: timestamp("archived_at", { withTimezone: true, mode: "string" }),
  hasPendingCancellationRequest: boolean("has_pending_cancellation_request").notNull().default(false),
 metadata: jsonb("metadata").$type<OrderMetadata | null>(),
 createdAt: timestamp("created_at", { withTimezone: true, mode: "string" }).notNull(),
 updatedAt: timestamp("updated_at", { withTimezone: true, mode: "string" }).notNull(),
}, (t) => [
 index("orders_customer_id_idx").on(t.customerId),
  check(
    "orders_status_check",
    sql`${t.status} in ('pending', 'processing', 'shipped', 'delivered', 'cancelled', 'refunded')`,
  ),
  check(
    "orders_payment_status_check",
    sql`${t.paymentStatus} in ('pending', 'captured', 'failed', 'refunded')`,
  ),
])

export const orderItems = pgTable("order_items", {
  id: text("id").primaryKey(),
  orderId: text("order_id")
    .notNull()
    .references(() => orders.id, { onDelete: "cascade" }),
 name: text("name"),
 sku: text("sku"),
 /** The product the line was bought from. Null on lines typed in by hand. */
 productId: text("product_id").references(() => products.id, { onDelete: "set null" }),
 /** Set only when the buyer picked a variant rather than the product itself. */
 variantId: text("variant_id").references(() => productVariants.id, { onDelete: "set null" }),
 quantity: integer("quantity").notNull().default(1),
 unitAmountMinor: integer("unit_amount_minor"),
}, (t) => [index("order_items_order_id_idx").on(t.orderId)])

export const paymentAttempts = pgTable("payment_attempts", {
  id: text("id").primaryKey(),
  orderId: text("order_id").references(() => orders.id, { onDelete: "set null" }),
  customerName: text("customer_name").notNull(),
  customerEmail: text("customer_email").notNull().default(""),
  paymentStatus: text("payment_status").notNull(),
  totalAmountMinor: integer("total_amount_minor").notNull(),
  currencyCode: text("currency_code").notNull().default("usd"),
  provider: text("provider"),
  externalId: text("external_id"),
  failureReason: text("failure_reason"),
  createdAt: timestamp("created_at", { withTimezone: true, mode: "string" }).notNull(),
}, (t) => [
  index("payment_attempts_order_id_idx").on(t.orderId),
  check(
    "payment_attempts_status_check",
    sql`${t.paymentStatus} in ('pending', 'captured', 'failed', 'refunded')`,
  ),
])

export const products = pgTable(
 "products",
 {
 id: text("id").primaryKey(),
 title: text("title").notNull(),
 handle: text("handle").notNull(),
 status: text("status").notNull(),
 sku: text("sku"),
 barcode: text("barcode"),
 description: text("description").notNull().default(""),
 shortDescription: text("short_description").notNull().default(""),
 brand: text("brand").notNull().default(""),
 priceAmountMinor: integer("price_amount_minor").notNull(),
 compareAtAmountMinor: integer("compare_at_amount_minor"),
 stockQuantity: integer("stock_quantity").notNull().default(0),
 categoryId: text("category_id"),
 /** Storefront content with no column of its own. The shape is `ProductMetadata`. */
 metadata: jsonb("metadata").$type<ProductMetadata | null>(),
 archivedAt: timestamp("archived_at", { withTimezone: true, mode: "string" }),
 createdAt: timestamp("created_at", { withTimezone: true, mode: "string" }).notNull(),
 updatedAt: timestamp("updated_at", { withTimezone: true, mode: "string" }).notNull(),
 },
 (t) => [
 uniqueIndex("products_handle_unique").on(t.handle),
 index("products_category_id_idx").on(t.categoryId),
 check("products_status_check", sql`${t.status} in ('published', 'draft')`),
 ],
)

/**
 * One purchasable version of a product. The product row is the default
 * version; extra rows differ by color, size, material or style and carry
 * their own price and stock.
 */
export const productVariants = pgTable(
 "product_variants",
 {
 id: text("id").primaryKey(),
 productId: text("product_id")
 .notNull()
 .references(() => products.id, { onDelete: "cascade" }),
 title: text("title").notNull(),
 sku: text("sku"),
 priceAmountMinor: integer("price_amount_minor").notNull(),
 compareAtAmountMinor: integer("compare_at_amount_minor"),
 stockQuantity: integer("stock_quantity").notNull().default(0),
 color: text("color"),
 size: text("size"),
 material: text("material"),
 style: text("style"),
 imageUrl: text("image_url"),
 rank: integer("rank").notNull().default(0),
 createdAt: timestamp("created_at", { withTimezone: true, mode: "string" }).notNull(),
 updatedAt: timestamp("updated_at", { withTimezone: true, mode: "string" }).notNull(),
 },
 (t) => [index("product_variants_product_idx").on(t.productId)],
)

export const categories = pgTable(
  "categories",
  {
    id: text("id").primaryKey(),
    name: text("name").notNull(),
    handle: text("handle").notNull(),
    description: text("description"), parentId: text("parent_id"),
    isActive: boolean("is_active").notNull().default(true),
    rank: integer("rank").notNull().default(0),
  },
  (t) => [uniqueIndex("categories_handle_unique").on(t.handle)],
)

export const collections = pgTable(
  "collections",
  {
    id: text("id").primaryKey(),
    title: text("title").notNull(),
    handle: text("handle").notNull(),
    isActive: boolean("is_active").notNull().default(true),
    rank: integer("rank").notNull().default(0),
  },
  (t) => [uniqueIndex("collections_handle_unique").on(t.handle)],
)

export const productCollections = pgTable(
  "product_collections",
  {
    productId: text("product_id")
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    collectionId: text("collection_id")
      .notNull()
      .references(() => collections.id, { onDelete: "cascade" }),
  },
  (t) => [
    uniqueIndex("product_collections_unique").on(t.productId, t.collectionId),
    index("product_collections_collection_idx").on(t.collectionId),
  ],
)

export const abandonedCarts = pgTable(
  "abandoned_carts",
  {
    id: text("id").primaryKey(),
    customerName: text("customer_name"),
    customerEmail: text("customer_email").notNull().default(""),
    kind: text("kind").notNull(),
 itemsCount: integer("items_count").notNull().default(0),
 totalAmountMinor: integer("total_amount_minor").notNull().default(0),
 /** The lines, priced when the cart was saved. Empty for carts saved before this existed. */
 items: jsonb("items").$type<CartItem[]>().notNull().default([]),
    reminderStatus: text("reminder_status").notNull().default("awaiting"),
    updatedAt: timestamp("updated_at", { withTimezone: true, mode: "string" }).notNull(),
  },
 (t) => [
 // One row per email, compared case-insensitively, so two checkouts cannot
 // each leave their own copy of the same cart.
 uniqueIndex("abandoned_carts_email_unique").on(sql`lower(${t.customerEmail})`),
 check("abandoned_carts_kind_check", sql`${t.kind} in ('registered', 'guest', 'anonymous')`),
 check("abandoned_carts_reminder_check", sql`${t.reminderStatus} in ('awaiting', 'sent')`),
 ],
)

export const reviews = pgTable(
  "reviews",
  {
    id: text("id").primaryKey(),
    productId: text("product_id").references(() => products.id, { onDelete: "set null" }),
    productTitle: text("product_title").notNull(),
    customerName: text("customer_name"),
    customerEmail: text("customer_email").notNull().default(""),
    rating: integer("rating").notNull(),
    content: text("content"),
    status: text("status").notNull(),
    hasReply: boolean("has_reply").notNull().default(false),
    hasPhotos: boolean("has_photos").notNull().default(false),
    createdAt: timestamp("created_at", { withTimezone: true, mode: "string" }).notNull(),
  },
  (t) => [
    index("reviews_product_id_idx").on(t.productId),
    check("reviews_rating_check", sql`${t.rating} between 1 and 5`),
    check("reviews_status_check", sql`${t.status} in ('pending', 'approved', 'rejected')`),
  ],
)

export { campaigns } from "./campaigns"

export const orderEvents = pgTable("order_events", {
  id: text("id").primaryKey(),
  orderId: text("order_id")
    .notNull()
    .references(() => orders.id, { onDelete: "cascade" }),
  type: text("type").notNull(),
  payload: jsonb("payload").$type<OrderEventPayload | null>(),
  actor: text("actor"),
  createdAt: timestamp("created_at", { withTimezone: true, mode: "string" }).notNull(),
}, (t) => [index("order_events_order_id_idx").on(t.orderId)])

/**
 * A named set of permissions. `owner` is built in and always holds every
 * permission; the rest are edited from Settings → Roles. A role with no row
 * yet falls back to the built-in `staff` set, so a fresh database still signs in.
 */
export const roles = pgTable("roles", {
 id: text("id").primaryKey(),
 name: text("name").notNull(),
 /** Permission keys from `src/server/auth/permissions.ts`. `owner` ignores this and holds all of them. */
 permissions: jsonb("permissions").$type<string[]>().notNull().default([]),
 createdAt: timestamp("created_at", { withTimezone: true, mode: "string" }).notNull(),
 updatedAt: timestamp("updated_at", { withTimezone: true, mode: "string" }).notNull(),
})

/**
 * People who can sign in to the panel. Each person holds one role; what they
 * can open is that role's permissions. Only local demos can sign in
 * without a staff record before the first owner exists.
 */
export const staff = pgTable(
 "staff",
 {
 id: text("id").primaryKey(),
 email: text("email").notNull(),
 name: text("name").notNull().default(""),
 passwordHash: text("password_hash").notNull(),
 roleId: text("role_id")
 .notNull()
 .default("staff")
 .references(() => roles.id),
 createdAt: timestamp("created_at", { withTimezone: true, mode: "string" }).notNull(),
 updatedAt: timestamp("updated_at", { withTimezone: true, mode: "string" }).notNull(),
 },
 (t) => [uniqueIndex("staff_email_unique").on(sql`lower(${t.email})`)],
)

/** Single-row store settings the owner edits in the panel (id is always "store"). */
export const storeSettings = pgTable("store_settings", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  locale: text("locale").notNull(),
  currency: text("currency").notNull(),
  announcement: text("announcement").notNull(),
  featuredCollection: text("featured_collection").notNull(),
 shippingDetail: text("shipping_detail").notNull(),
 returnsDetail: text("returns_detail").notNull(),
  /** Contact address the storefront prints on its policy pages and footer. */
 email: text("email").notNull().default(""),
 /** Flat fee added to every checkout, in minor units. 0 means free. The browser cannot change it. */
 shippingAmountMinor: integer("shipping_amount_minor").notNull().default(0),
  updatedAt: timestamp("updated_at", { withTimezone: true, mode: "string" }).notNull(),
})
