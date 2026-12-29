# Architecture

The Astro storefront serves shoppers. The Next.js engine runs the admin panel and Store API. Only the engine connects to PostgreSQL.

## Follow one order

Follow one medium Studio Tee from [Your first sale](FIRST_SALE.md) through online checkout. Start with five in stock, a $48 price and $5 shipping. The counts assume no other orders.

### Browse

Shopper → Astro → Store API → PostgreSQL

**5 available.** The storefront requests `GET /api/store/products/studio-tee`. Selecting a size or adding it to the cart leaves inventory unchanged. Trace the request from `theme/src/lib/api.ts` to `src/server/db/storefront/storefront-catalog.ts`.

### Checkout

Cart → Store API → Engine → Stripe

**4 available.** The Store API invokes the engine’s checkout logic. The engine prices the selected variant and adds shipping. It commits the $53 order, lines, payment attempt and reservation together. Only then does the engine request a Stripe session. If no session opens, cancellation releases the reservation. See `src/server/db/storefront/storefront-checkout.ts`.

### Payment

Stripe → Astro → Engine → PostgreSQL

**4 available.** The storefront proxy forwards the original webhook to `src/app/api/store/stripe/webhook/route.ts`. The engine checks the signature and matches the paid session to the order, amount and currency. Capture keeps the original reservation. A repeat event must never deduct a second unit.

### Refund

Operator → Admin → Engine → PostgreSQL

**5 available.** First issue and confirm the full refund through the payment provider. Then use **Record external refund** in the panel. The engine records the state and restores the captured order’s stock once. Trace the transaction in `src/server/db/order-status.ts`.

## What I decided, and why

I wanted a local engine one person can read. I did not want a hosted platform, an app marketplace, or several tenants in one process. One installation serves one merchant. The Astro storefront calls the Next.js engine, which owns the PostgreSQL connection. The two services can share a host or run in separate containers. See [Deployment](DEPLOYMENT.md). If the community grows, it grows by editing this code and sending the edit back.

**Next.js for the admin and API.** The panel is an authenticated application
that loads live data and makes frequent edits. App Router puts server-rendered
pages, Server Actions for panel edits, and HTTP handlers for storefronts in the
same deployment. The benefit is one place to trace a write from the panel to
Postgres. The cost is that panel developers need to understand Next's server and
client boundaries. Those boundaries stop at the public Store API.

**Astro for the storefront.** Most catalog content is HTML rendered on the
server, with client islands for interactions such as the cart and gallery. This
lets the theme decide which pieces need browser JavaScript without giving up
server rendering against live catalog data. It does mean running a second app
with its own package and deployment. The trade buys an independently
replaceable storefront. Astro reduces the need to ship client JavaScript; it
does not guarantee a particular load time.

**A modular monolith for commerce.** Checkout coordinates an order, a payment
attempt, and a stock reservation in one Postgres transaction. Keeping those
writes in one engine makes that consistency easier to preserve. Catalog,
orders, and other features still have separate entry points. The trade is one
engine release for those domains and one store per deployment. The storefront
and external service adapters are the intended replacement points; see
[why there is no plugin API](adr/0001-extension-points.md).

**AI-assisted changes follow the same boundaries as human changes.**
[AGENTS.md](../AGENTS.md) routes a task to the relevant files and explains
invariants. The [agent walkthrough](AGENT_WORKFLOW.md) shows a change traced
through real code and tests. Lint catches oversized files in the covered panel
code and direct imports from features into the database layer. Tests cover
specific behavior; neither lint nor written instructions guarantee that every
agent change is correct.

Vendor services are adapters in `src/server/services/` (`payment.ts`, `mailer.ts`, `storage.ts`). The rest of the code does not name Stripe, Resend, or S3. Each service is optional and keyed by the environment. No payment key means checkout refuses the order. No mail key means the mail is skipped. No storage key means uploads are refused, instead of saving a URL that only exists on one machine.

The theme only talks to `/api/store/*`. It never opens the database. That split is what lets you throw the theme away and keep the engine, or the other way around. Store settings the owner edits (brand, contact email, featured collection, policy copy, currency) live in the panel and the `store_settings` table, served by `GET /api/store/settings`. The currency is one per store, picked from `src/config/currency.ts`. There is no exchange rate. Prices are already in the chosen currency, and changing the setting does not convert existing prices or past orders. `theme/src/lib/store.ts` is the fallback the theme uses before the API responds.

Discount campaigns and product reviews are in the core because a store without them is not a store. Delivery address, shipping policy copy, tracking number, and cargo company are stored too. The shipping charge is one flat fee in Store settings, 0 when shipping is free. It is copied onto the order. A per-country rate table is not here: every country prices that differently, and a half-built one would be worse than a single number the owner can change.

## The pieces

```mermaid
flowchart LR
  Browser --> AppRouter
  AppRouter --> AdminPages
  AdminPages --> ServerLoaders
  ServerLoaders --> Postgres
  AdminPages --> ClientLists
  ClientLists --> ServerActions
  ServerActions --> Postgres
  ClientLists --> AdminAPI
  AdminAPI --> Postgres
```

- **UI:** Next.js App Router under `src/app/(panel)/*`. URLs look like `/orders`. There is no `/admin` prefix. I dropped it because the panel is the app; the prefix was only noise.
- **Data:** Postgres via Drizzle (`src/server/db/`). For source development, start `docker compose up -d --wait postgres`, then `npm run db:migrate`. Optional `npm run db:seed` populates an empty store and never truncates an existing one.
- **Storefront next to the panel:** `sh scripts/quickstart.sh` runs both with Docker. The panel is port 3000, the theme is port 4322, and the theme waits until the panel is healthy. `npm run dev` is the panel alone. `npm run dev:all` starts the panel and the storefront together.
- **Domain:** `src/features/<domain>/` holds queries, Server Actions, Zod schema, filters, copy, and form models. Panel UI lives in `src/components/admin/<domain>-*/`. Catalog UI is `components/admin/catalog/`. JSX inside `features/` is the list kit plus four server loaders that authorize, load, and render a form: `product-page.tsx`, `category-page.tsx`, `collection-page.tsx`, `campaign-page.tsx`.
- **API:** Route handlers under `src/app/api/admin/*` exist only where HTTP is actually required. Today that is order export, media upload, and admin logout. Everyday panel edits are Server Actions, not a second REST API. Customer detail is the `/customers/[id]` page.
- **Storefront:** the Astro theme in `theme/` (its own package, port 4322) renders home, listing, product, cart, checkout, confirmation, and account pages against the store API.

## Routes

| Concern | Location |
|---------|----------|
| Canonical English paths | `src/config/admin-routes.ts` |
| Sidebar groups | `src/config/admin-nav.ts` |
| Old `/admin/*` URLs | `src/config/admin-legacy-redirects.ts`, `next.config.ts` |

Pages that exist today: **Dashboard**, **Orders** (list and detail), **Products** (list, create, edit), **Customers** (list and detail), **Categories**, **Collections**, **Abandoned carts**, **Payments**, **Campaigns**, **Reviews**, **Store settings**, **Roles** (people and the pages each role opens), and **Profile** (your own name, email, and password). `admin-routes.ts` lists only paths that have a page.

`/` redirects to `/dashboard`. Old `/admin/*` URLs 308 to the same path without the prefix, so a bookmark from an earlier build still opens.

## Money, locale, checkout

The fallback market is in `src/config/store.ts`: `en-US` and `usd`, used before store settings load. Once they load, the admin layout sets `data-admin-locale` and `data-admin-currency` on `<html>`, and the panel formats money in the currency the store charges in.

Money is integer minor units in Postgres. Display goes through `formatPrice()` in `src/lib/utils.ts`. Checkout ignores prices the browser sends. The order total is merchandise minus discount, never below 0, plus the flat shipping fee from Store settings. The browser cannot send that fee.

Checkout refuses the order when no payment provider is configured. If a provider is configured but no payment session opens, the order is cancelled and the stock comes back.

The order, its lines, the payment attempt, and the stock reservation commit in one transaction. Stock is held when the order is placed. A line that asks for more than is on hand refuses the order and rolls the write back. I did not clamp the quantity to whatever is left, because the customer would be charged for a different cart than the one they saw.

Where a product has variants, its stock is the sum of theirs. A sale moves the variant, then rewrites that sum. A product with no variants is sold from its own count. Cancelling returns the reservation whether or not the order was paid, so an abandoned checkout does not hold units forever. A day-old unpaid order is cancelled by a sweep the server starts itself, once an hour from startup. Opening the orders or payments list runs the same sweep, so you do not wait out the hour. A refund returns stock only for a captured order, and only once.

The Stripe webhook verifies the signature and captures only when the charged amount and currency match the order, shipping included. The confirmation email is sent only then. If the send fails, the order records that and the panel can try again. A hand-entered order picks real variants, prices them from the database, and takes their stock in the same write. A campaign with no redemption left leaves the order pending, stock still reserved, until the order is cancelled. The redemption is counted before the order is marked captured. Row ids are `newId()` (`src/server/db/ids.ts`). The visible order number is a Postgres sequence.

## How a list is built

Orders are the reference. UI is `src/components/admin/orders-list/`. Domain is `src/features/orders/`. Catalog uses the same split: UI in `src/components/admin/catalog/`, domain in `src/features/catalog/`.

1. **Filters and sort** live in `src/features/<domain>/` and sync to the URL.
2. **Server page data** is `src/features/<domain>/queries.ts`, which calls the matching store in `src/server/db/` (`orders-store.ts`, `customers-store.ts`, `payments-store.ts`, `catalog/`).
3. **The page** under `src/app/(panel)/` calls the loader and passes props to the list.
4. **The client controller** handles refresh, dialogs, and bulk actions. Selection and pagination come from `src/features/list-kit/`.
5. **Mutations** are Server Actions in `features/*/actions.ts`. Each one starts with `requirePermission()`, which rejects a missing session and a role that does not grant the page.

Orders keeps navigation, selection, and mutations in one controller, `use-orders-list-controller.ts`. Those pieces read each other’s state, so three hooks only pass the same values between files. The 300-line lint is a nudge to stay readable. It is not a reason to cut a file that still fits.

I share the shell and leave the behaviour in the list. `components/admin/catalog/row-menu.tsx` is the ⋮ trigger several catalog lists had copied. `active-bulk-bar.tsx` is the select / activate / deactivate / delete bar for categories and collections. Each list passes its own labels and its own rows. I did not merge the five catalog `list.tsx`, `table.tsx`, and `filter-menu.tsx` files. They share a filename. The filters ask different questions, and delete is different: a category that still has products stays and is counted, a collection is removed. One generic list would need a prop for every difference, which is the plugin surface I was avoiding. Product and cart bulk bars stay separate for the same reason.

I have not split the repo into a monorepo. The panel and the theme are already separate packages. I have not added a pile of new nav modules. The next screen should be one a real store asks for. I have not put TanStack Table on every list. The columns we have do not need it yet.

Roles are rows in `roles`. `owner` is built in and holds every permission. `requireOwner()` is the `staff` permission, used by the roles page and its actions.

Orders are archived or cancelled, not hard-deleted. The timeline is `order_events`. Customers follow the same idea: a `cust_*` row sets `customers.archived_at`, while an email or `guest:*` list key (no customer row) is written to `customer_archives`. That table refuses a `cust_*` id, so the same id cannot be recorded in both.

## The shell

`src/app/(panel)/layout.tsx` is the sidebar, header, inset panel, theme bootstrap, and store dataset defaults. Color tokens live in `src/styles/admin-theme/palette.css`. See `docs/THEMING.md`.

## Checks I run

Use [Testing](TESTING.md) to choose a suite and understand which commands write data.

- ESLint, including `max-lines` and `shipecom/no-hardcoded-ui-text`.
- Typecheck: `npm run check`.
- Unused exports and a production build: `npm run verify`.

The 300-line lint limit excludes blank lines and comments. Use it to notice
mixed responsibilities; do not split cohesive code just to hit a number.
Document exceptions in `eslint.config.mjs`. The separate Astro package is not
covered by this lint rule.

## Where new data goes

List shapes stay in `src/features/<domain>/`. `src/lib/admin/` holds only what no domain owns: formatting, icons, nav, and shared UI helpers. `src/server/db/` does not import from `features/`. A store takes a plain query object and returns its own record type, and the feature maps between them. New tables and the queries that read them go in `src/server/db/`, not in a JSON file beside the component.

If you are adding a screen, `docs/MODULE_RECIPE.md` is the path I copy. If you are wondering why there is no plugin hook, `docs/adr/0001-extension-points.md` is the reason.
