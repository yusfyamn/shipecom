CREATE SEQUENCE "public"."order_display_seq" INCREMENT BY 1 MINVALUE 1 MAXVALUE 9223372036854775807 START WITH 1000 CACHE 1;
--> statement-breakpoint
CREATE TABLE "abandoned_carts" (
	"id" text PRIMARY KEY NOT NULL,
	"customer_name" text,
	"customer_email" text DEFAULT '' NOT NULL,
	"kind" text NOT NULL,
	"items_count" integer DEFAULT 0 NOT NULL,
	"total_amount_minor" integer DEFAULT 0 NOT NULL,
	"items" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"reminder_status" text DEFAULT 'awaiting' NOT NULL,
	"updated_at" timestamp with time zone NOT NULL,
	CONSTRAINT "abandoned_carts_kind_check" CHECK ("abandoned_carts"."kind" in ('registered', 'guest', 'anonymous')),
	CONSTRAINT "abandoned_carts_reminder_check" CHECK ("abandoned_carts"."reminder_status" in ('awaiting', 'sent'))
);

--> statement-breakpoint
CREATE TABLE "campaigns" (
	"id" text PRIMARY KEY NOT NULL,
	"code" text NOT NULL,
	"name" text,
	"status" text NOT NULL,
	"application" text NOT NULL,
	"method" text NOT NULL,
	"value" integer NOT NULL,
	"min_subtotal_minor" integer,
	"requirement_minor" integer,
	"buy_quantity" integer,
	"get_quantity" integer,
	"scope" text DEFAULT 'order' NOT NULL,
	"scope_id" text,
	"usage_count" integer DEFAULT 0 NOT NULL,
	"usage_limit" integer,
	"starts_at" timestamp with time zone,
	"ends_at" timestamp with time zone,
	"created_at" timestamp with time zone NOT NULL,
	CONSTRAINT "campaigns_status_check" CHECK ("campaigns"."status" in ('active', 'scheduled', 'expired', 'disabled')),
	CONSTRAINT "campaigns_application_check" CHECK ("campaigns"."application" in ('code', 'automatic')),
	CONSTRAINT "campaigns_method_check" CHECK ("campaigns"."method" in ('percent', 'fixed', 'amount_off', 'buy_x_get_y')),
	CONSTRAINT "campaigns_scope_check" CHECK ("campaigns"."scope" in ('order', 'products', 'collection'))
);

--> statement-breakpoint
CREATE TABLE "categories" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"handle" text NOT NULL,
	"description" text,
	"parent_id" text,
	"is_active" boolean DEFAULT true NOT NULL,
	"rank" integer DEFAULT 0 NOT NULL
);

--> statement-breakpoint
CREATE TABLE "collections" (
	"id" text PRIMARY KEY NOT NULL,
	"title" text NOT NULL,
	"handle" text NOT NULL,
	"is_active" boolean DEFAULT true NOT NULL,
	"rank" integer DEFAULT 0 NOT NULL
);

--> statement-breakpoint
CREATE TABLE "customer_addresses" (
	"id" text PRIMARY KEY NOT NULL,
	"customer_id" text NOT NULL,
	"first_name" text NOT NULL,
	"last_name" text NOT NULL,
	"phone" text,
	"country_code" text DEFAULT 'US' NOT NULL,
	"city" text NOT NULL,
	"province" text,
	"postal_code" text,
	"address_1" text NOT NULL,
	"address_2" text,
	"is_default_shipping" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone NOT NULL,
	"updated_at" timestamp with time zone NOT NULL
);

--> statement-breakpoint
CREATE TABLE "customer_sessions" (
	"token" text PRIMARY KEY NOT NULL,
	"customer_id" text NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"created_at" timestamp with time zone NOT NULL
);

--> statement-breakpoint
CREATE TABLE "product_collections" (
	"product_id" text NOT NULL,
	"collection_id" text NOT NULL
);

--> statement-breakpoint
CREATE TABLE "product_variants" (
	"id" text PRIMARY KEY NOT NULL,
	"product_id" text NOT NULL,
	"title" text NOT NULL,
	"sku" text,
	"price_amount_minor" integer NOT NULL,
	"compare_at_amount_minor" integer,
	"stock_quantity" integer DEFAULT 0 NOT NULL,
	"color" text,
	"size" text,
	"material" text,
	"style" text,
	"image_url" text,
	"rank" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone NOT NULL,
	"updated_at" timestamp with time zone NOT NULL
);

--> statement-breakpoint
CREATE TABLE "products" (
	"id" text PRIMARY KEY NOT NULL,
	"title" text NOT NULL,
	"handle" text NOT NULL,
	"status" text NOT NULL,
	"sku" text,
	"barcode" text,
	"description" text DEFAULT '' NOT NULL,
	"short_description" text DEFAULT '' NOT NULL,
	"brand" text DEFAULT '' NOT NULL,
	"price_amount_minor" integer NOT NULL,
	"compare_at_amount_minor" integer,
	"stock_quantity" integer DEFAULT 0 NOT NULL,
	"category_id" text,
	"metadata" jsonb,
	"archived_at" timestamp with time zone,
	"created_at" timestamp with time zone NOT NULL,
	"updated_at" timestamp with time zone NOT NULL,
	CONSTRAINT "products_status_check" CHECK ("products"."status" in ('published', 'draft'))
);

--> statement-breakpoint
CREATE TABLE "reviews" (
	"id" text PRIMARY KEY NOT NULL,
	"product_id" text,
	"product_title" text NOT NULL,
	"customer_name" text,
	"customer_email" text DEFAULT '' NOT NULL,
	"rating" integer NOT NULL,
	"content" text,
	"status" text NOT NULL,
	"has_reply" boolean DEFAULT false NOT NULL,
	"has_photos" boolean DEFAULT false NOT NULL,
	"created_at" timestamp with time zone NOT NULL,
	CONSTRAINT "reviews_rating_check" CHECK ("reviews"."rating" between 1 and 5),
	CONSTRAINT "reviews_status_check" CHECK ("reviews"."status" in ('pending', 'approved', 'rejected'))
);

--> statement-breakpoint
CREATE TABLE "roles" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"permissions" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"created_at" timestamp with time zone NOT NULL,
	"updated_at" timestamp with time zone NOT NULL
);

--> statement-breakpoint
CREATE TABLE "staff" (
	"id" text PRIMARY KEY NOT NULL,
	"email" text NOT NULL,
	"name" text DEFAULT '' NOT NULL,
	"password_hash" text NOT NULL,
	"role_id" text DEFAULT 'staff' NOT NULL,
	"created_at" timestamp with time zone NOT NULL,
	"updated_at" timestamp with time zone NOT NULL
);

--> statement-breakpoint
CREATE TABLE "store_settings" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"locale" text NOT NULL,
	"currency" text NOT NULL,
	"announcement" text NOT NULL,
	"featured_collection" text NOT NULL,
	"shipping_detail" text NOT NULL,
	"returns_detail" text NOT NULL,
	"email" text DEFAULT '' NOT NULL,
	"shipping_amount_minor" integer DEFAULT 0 NOT NULL,
	"updated_at" timestamp with time zone NOT NULL
);

--> statement-breakpoint
DROP INDEX "customers_email_unique";
--> statement-breakpoint
ALTER TABLE "orders" ALTER COLUMN "display_id" SET DEFAULT nextval('order_display_seq');
--> statement-breakpoint
SELECT setval('order_display_seq', GREATEST(COALESCE(MAX("display_id"), 1000), 1000), COALESCE(MAX("display_id") >= 1000, false)) FROM "orders";
--> statement-breakpoint
ALTER TABLE "customers" ADD COLUMN "password_hash" text;
--> statement-breakpoint
ALTER TABLE "order_items" ADD COLUMN "product_id" text;
--> statement-breakpoint
ALTER TABLE "order_items" ADD COLUMN "variant_id" text;
--> statement-breakpoint
ALTER TABLE "customer_addresses" ADD CONSTRAINT "customer_addresses_customer_id_customers_id_fk" FOREIGN KEY ("customer_id") REFERENCES "public"."customers"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "customer_sessions" ADD CONSTRAINT "customer_sessions_customer_id_customers_id_fk" FOREIGN KEY ("customer_id") REFERENCES "public"."customers"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "product_collections" ADD CONSTRAINT "product_collections_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "product_collections" ADD CONSTRAINT "product_collections_collection_id_collections_id_fk" FOREIGN KEY ("collection_id") REFERENCES "public"."collections"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "product_variants" ADD CONSTRAINT "product_variants_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE cascade ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "reviews" ADD CONSTRAINT "reviews_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE set null ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "staff" ADD CONSTRAINT "staff_role_id_roles_id_fk" FOREIGN KEY ("role_id") REFERENCES "public"."roles"("id") ON DELETE no action ON UPDATE no action;
--> statement-breakpoint
CREATE UNIQUE INDEX "abandoned_carts_email_unique" ON "abandoned_carts" USING btree (lower("customer_email"));
--> statement-breakpoint
CREATE UNIQUE INDEX "campaigns_code_unique" ON "campaigns" USING btree ("code");
--> statement-breakpoint
CREATE UNIQUE INDEX "categories_handle_unique" ON "categories" USING btree ("handle");
--> statement-breakpoint
CREATE UNIQUE INDEX "collections_handle_unique" ON "collections" USING btree ("handle");
--> statement-breakpoint
CREATE INDEX "customer_addresses_customer_idx" ON "customer_addresses" USING btree ("customer_id");
--> statement-breakpoint
CREATE INDEX "customer_sessions_customer_idx" ON "customer_sessions" USING btree ("customer_id");
--> statement-breakpoint
CREATE UNIQUE INDEX "product_collections_unique" ON "product_collections" USING btree ("product_id","collection_id");
--> statement-breakpoint
CREATE INDEX "product_collections_collection_idx" ON "product_collections" USING btree ("collection_id");
--> statement-breakpoint
CREATE INDEX "product_variants_product_idx" ON "product_variants" USING btree ("product_id");
--> statement-breakpoint
CREATE UNIQUE INDEX "products_handle_unique" ON "products" USING btree ("handle");
--> statement-breakpoint
CREATE INDEX "products_category_id_idx" ON "products" USING btree ("category_id");
--> statement-breakpoint
CREATE INDEX "reviews_product_id_idx" ON "reviews" USING btree ("product_id");
--> statement-breakpoint
CREATE UNIQUE INDEX "staff_email_unique" ON "staff" USING btree (lower("email"));
--> statement-breakpoint
ALTER TABLE "order_items" ADD CONSTRAINT "order_items_product_id_products_id_fk" FOREIGN KEY ("product_id") REFERENCES "public"."products"("id") ON DELETE set null ON UPDATE no action;
--> statement-breakpoint
ALTER TABLE "order_items" ADD CONSTRAINT "order_items_variant_id_product_variants_id_fk" FOREIGN KEY ("variant_id") REFERENCES "public"."product_variants"("id") ON DELETE set null ON UPDATE no action;
--> statement-breakpoint
CREATE UNIQUE INDEX "customers_email_unique" ON "customers" USING btree (lower("email"));
--> statement-breakpoint
ALTER TABLE "customer_archives" ADD CONSTRAINT "customer_archives_not_customer_check" CHECK ("customer_archives"."aggregate_id" not like 'cust\_%');
