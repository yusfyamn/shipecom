# shipecom — what is already built

English-first, open-source e-commerce engine. This is the briefing I would give a person, or the AI they ask, before they change the code. It says what exists and why it behaves that way. It is not a list of decisions you have to keep.

A shorter tour of the folders is `docs/ARCHITECTURE.md`. The lines a casual edit must not cross are `AGENTS.md`.

---

## What it is

shipecom is a local engine one person can run and still read. I did not build a hosted platform, an app marketplace, or several stores in one database. If other people use it, they change the code and can send that change back.

It is for developers and technical founders who run their own store and want to read what they are running.

Nothing is gated. There is no license check and no telemetry. The code a store runs is the whole product.

Data is Postgres through Drizzle (`DATABASE_URL`). The tables you will meet first are `customers`, `orders`, `order_items`, `payment_attempts`, `order_events`, plus the catalog tables. `npm run db:migrate` prepares a fresh database. Demo data is `npm run db:seed` and is inserted in a transaction only if the store has no catalog, orders or customers. `sh scripts/quickstart.sh` turns it on for the local Compose stack. Restarting does not replace existing rows.

Customers are archived, not hard-deleted. A `cust_*` row uses `customers.archived_at`. An email or a `guest:*` list key with no customer row uses `customer_archives`. That table refuses a `cust_*` id, so one id cannot be recorded in both places. I split them because a guest is not a customer row, and writing both for the same id made the archive list lie.

The panel copy and the URL slugs are English. Numbers and dates follow the active store market in `src/config/store.ts`. The default is `en-US` / USD. Store settings can pick another currency from `src/config/currency.ts`. Switching it does not convert prices that are already stored.

## Stack

Next.js 16 (App Router), React 19, Tailwind 4, Base UI, React Aria where the date picker needs it, Lucide icons, Zod, Drizzle, Sonner toasts. The storefront is Astro 7 with React islands in `theme/` on port 4322. It only talks to `/api/store/*`.

Scripts: `dev`, `lint`, `check`, `knip`, `verify`, `db:push`, `db:seed`, `db:migrate`. The theme builds with `npm run build` inside `theme/`.

---

## Where things live

Routes are listed in `src/config/admin-routes.ts` (`/orders`, `/customers`, `/payments`, no `/admin` prefix). I dropped the prefix because the panel is the app.

A page under `src/app/(panel)/` stays thin. It calls a loader in `src/features/*/queries.ts` and renders a component under `components/admin/`. Catalog UI is `components/admin/catalog/` (products, categories, campaigns, collections, carts, reviews). `src/features/catalog/` keeps the queries, actions, filters, copy, form models, and four server loaders: `product-page.tsx`, `category-page.tsx`, `collection-page.tsx`, `campaign-page.tsx`.

Edits are Server Actions in `src/features/*/actions.ts`. Each one starts by checking the session and the role. HTTP under `/api/admin/*` is only for things that need a real request: order export, media upload, admin logout. Customer detail is the page.

Access is roles. The `roles` table holds a name and the panel areas it opens, edited at `/settings/roles`. Each `staff` row points at one role. `owner` is built in and holds every area. A page and the edits on that page share one permission. The nav and a typed URL both hide what the role cannot open. I stopped there on purpose: a second layer of per-button permissions was more machinery than a one-store panel needed.

`/settings/profile` is where a person changes their own name, email, and password. `/settings/roles` is one list of people, searchable by name or email, with the role’s pages and a row menu for the password and removal. Only local demo launchers enable the built-in login while there is no owner. For a real store follow [owner setup](DEPLOYMENT.md).

The store API is `src/app/api/store/*`: products (search is a query on this route, not its own path), categories, collections, cart reprice, promotions, checkout, reviews, settings, the Stripe webhook, customer auth, and orders. There is no `/api/store/search`.

Adapters are `src/server/services/`: `payment.ts` (Stripe today), `mailer.ts` (Resend), `storage.ts` (S3-compatible). The rest of the code does not name the vendor. Each one is optional. See `.env.example`.

The cart in the theme is a nanostores atom, saved in localStorage and repriced from the API when it loads. Owner settings go panel → `store_settings` → `GET /api/store/settings`. The theme lays them over the defaults in `theme/src/lib/store.ts`, on the server and in islands (`theme/src/lib/settings.ts`).

Shared list behaviour is `src/features/list-kit/`: filters in the URL, pagination, row selection.

How I add a screen: `docs/MODULE_RECIPE.md`. Why there is no plugin hook: `docs/adr/0001-extension-points.md`.

---

## What you can click today

**Panel.** `/dashboard` compares a period with the one before it: today, yesterday, 7 days, 30 days, 6 months, 1 year, or a custom range. It shows revenue, orders, average order, new customers, the status breakdown, daily captured revenue, top sellers, and recent orders. `/orders` has detail and an activity trail from `order_events`. `/customers` has detail. `/payments` shows failed and unfinished attempts, which the orders list hides; cancelling a pending one there returns the stock it reserved. The catalog has a product form (image and video upload when storage is configured, otherwise a URL), and full create / edit / archive for categories, collections, and campaigns. Promo codes apply at checkout. Reviews can be approved or rejected. Abandoned carts send one reminder when you press the button (`awaiting` → `sent`); I did not build a drip sequence. Store settings, roles, and profile are there. Delivery address, shipping policy copy, tracking number, and cargo company are stored.

**Theme.** Home (hero, category tiles, featured products), `/shop` plus category and collection listings (filters, sort, pagination, a mobile filter panel), the product page (gallery, variants, stock, trust badges, accordions, “Goes with”, “You may also like” filled out to four), a search panel and `/search`, the cart drawer and `/cart`, `/checkout` (priced again on the server, then a Stripe redirect; refused when Stripe is not configured), `/order/success`, `/login`, `/register`, `/account` (orders with tracking, profile, password, addresses), content pages at `/page/<slug>` (shipping, returns, privacy, terms from `theme/src/lib/content.ts`), and a 404. SEO basics are in place: canonical, Open Graph, favicon, product JSON-LD.

**Store API limits.** Checkout, customer auth (`login`, `register`, `change-password`), and review submission are counted per address in `src/server/http/rate-limit.ts`. One address gets 30 checkout calls and 10 auth calls a minute; past that the route answers 429. The count lives in the process. That is enough because one store is one container. If you ever run two containers, that count will not be shared, and you would want it in Postgres or Redis. Reading the catalog is not counted.

**Checkout.** `POST /api/store/checkout` recomputes prices and promotions from the database. The browser sends variant ids and quantities, not prices and not a shipping amount. I did that because a price from the browser is a price the customer can edit. The order total is merchandise minus discount, never below 0, plus the flat shipping fee from Store settings. 0 means free. The fee is copied onto the order, so changing the setting later does not rewrite it. There is no per-country rate table. The order, its lines, the payment attempt, and the stock reservation commit in one transaction. A line with less stock than asked refuses the order and nothing is written. Row ids come from `newId()` so two checkouts in the same millisecond do not collide. The number the customer sees is a Postgres sequence.

When Stripe is configured, checkout opens a session. The confirmation email is sent only after a matching capture, not when the order is created. `POST /api/store/stripe/webhook` checks the signature and passes the charged amount and currency to `captureCheckout`. A mismatch, or a campaign with no redemption left, leaves the order pending. The redemption is counted before the order is marked captured, so a spent campaign does not mark the order paid and then undo it. Stock stays reserved until the order is cancelled, by hand or on its own once the checkout is a day old. The server looks for those every hour from startup, and opening the orders or payments list does it immediately. Cancelling returns the reservation whether or not the order was paid. A refund returns stock only for a captured order, and only once. The store charges in the one currency chosen in Store settings.

**Deployment.** `sh scripts/quickstart.sh` starts the local Docker Compose stack: Postgres, the panel on port 3000, and the storefront on 4322. The theme waits for engine readiness. The app applies migrations on boot; see `docs/DEPLOYMENT.md` for existing `db:push` installations and production configuration. The theme reads `API_BASE_URL` at runtime and proxies browser `/api/store/*` calls through `theme/src/pages/api/store/[...path].ts`. In dev the Vite proxy does the same job. The browser only talks to the theme’s origin.

---

## A pattern you can copy

When I add a list I copy orders: filters, sort, and list types in `features/<domain>/`, the loader in `features/<domain>/queries.ts`, one client controller, and the list kit for selection and pagination. `lib/admin/` is shared formatting, icons, nav, and UI helpers. Domain code does not go there. `server/db/` does not import from `features/`.

## Why the panel looks like this

One controller per list, what the catalog files share, and why `src/styles/admin/` stayed are in `docs/ARCHITECTURE.md` and `docs/THEMING.md`. Deleting an order archives it. The row stays so `order_events` still has a trail.

## Things that look unfinished

These are open because each one needs its own change and a test. They are not secret decisions that the code is fine.

A status change returns its stock in the same write. `ordersStore.setStatus` and `expirePendingOrders` run `applyStatusEffects` and the order update inside one transaction. Stock has no guard of its own — `takeStock` adds the units whenever it is asked — so the two have to commit or roll back together. A failure leaves the order unchanged, and you can retry. `applyStatusEffects` joins the caller’s transaction when given one and opens its own otherwise. The redemption also refuses to go below zero.

Review ids use `newId()`, and one email keeps one cart. `submitStoreReview` takes its id from `newId()`, so two reviews in the same millisecond do not collide. `abandoned_carts` has a unique index on `lower(customer_email)`, and `rememberCart` turns a conflicting insert into an update, so two requests for the same email end on one row. `customers.email` has the same kind of index: `lower(email)`. Account, checkout, and a hand-entered sale store the address in lowercase, and lookups compare with `lower`, so `Ada@` and `ada@` are one person. `scripts/normalize-customer-emails.ts` folds older mixed-case rows before `db:push` replaces the index.

A refund that crashes mid-way is tested. `tests/stock.test.ts` returns the stock and the redemption inside a transaction, throws, and checks that neither moved and the order is still `processing`. It then refunds for real and checks a second refund adds nothing.

## Things that look missing and are a choice

Pending orders expire on their own. `expirePendingOrders` runs from `src/instrumentation.ts` once when the server starts and then every hour. The orders and payments lists run it too, so opening one does not wait out the hour. There is no worker and no job queue. I did not want to operate Redis and a queue for one hourly sweep. If you later send a lot of mail or resize a lot of images, a queue becomes reasonable. This sweep is not that moment.

The confirmation email is sent after the capture commits. The order records sent, failed, or skipped. Skipped means mail is not configured. Failed means the provider refused, and the order page has try again. There is still no queue. If the process dies between the capture and the send, the order has no receipt note and the same button sends it.

A hand-entered order picks real variants. The price comes from the database, the payment is already captured, and the stock moves in the same write. A short line refuses the order. Cancelling it later puts the units back.

Tests cover the core, and one list’s filters. `tests/` holds the money math, checkout, stock, customer archives, and `parseAdminOrdersSearchParams`. The panel components are not unit-tested. The filter parsers are pure, which is the shape worth testing. Orders has one. The other lists do not. A parser test pays off when a list’s filters get a rule that is easy to get wrong. A component test suite the size of the panel would mostly freeze the markup.

`theme/` is outside the 300-line lint. ESLint ignores `theme/**` because it is a separate Astro package with its own toolchain. `theme/src/islands/account/Account.tsx` is longer than 300 lines and nothing flags it. The limit applies to `src/`.

## In the core on purpose

Product reviews are in the core. Shoppers submit them, the panel approves or rejects them, and the storefront shows approved ones only. Discount campaigns (codes and automatic promos) are in the core too. They are price rules, not email marketing.

---

## Smoke test

`npm run smoke -- --demo`, against a disposable local demo, checks both HTTP services, the catalog, demo media, settings, cart pricing, the checkout gate, and customer auth. Without Stripe configured it checks that checkout is rejected; it does not simulate Stripe capture. CI runs the documented quick start and smoke checks in the `smoke` job in `.github/workflows/verify.yml`.

`npm run test` covers the money math and, against an isolated database created via TEST_DATABASE_URL, checkout and stock: a short order is refused and rolled back, a mismatched charge or a spent campaign leaves the order pending, a product with no variants is sold from its own count, a refund returns stock and the redemption once, and `customer_archives` refuses a `cust_*` id.

## Quality

ESLint: `max-lines` 300, `shipecom/no-hardcoded-ui-text` on admin UI. CI is `.github/workflows/verify.yml`. Those checks keep the repo in the shape I can still read. They are not a promise about your store’s features.

---

For a task-specific entry point, use [AGENTS.md](../AGENTS.md). This page is for
the behavior inventory; setup steps live in the [README](../README.md) and
contribution checks in [CONTRIBUTING](../CONTRIBUTING.md).
