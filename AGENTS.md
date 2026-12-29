# Working on shipecom

shipecom is one store: a Next.js admin and Store API backed by PostgreSQL/Drizzle,
plus an Astro storefront in `theme/`. The two JavaScript packages have separate
lockfiles. Do not start by loading every document; choose the entry point for
the requested change.

## Match the documentation

Start with the local `llms.txt` and the guide for the task. For web documentation, follow the documentation index in `/llms.txt` or the `docsIndex` URL in `/project.json`. Use the matching page’s Markdown for context. The full export is optional.

Compare `release.engine` and `release.storefront` with the versions in `package.json` and `theme/package.json`. Compare `release.contractId` with `info.x-shipecom.contractId` in `docs/openapi.json`. The docs ID in the local index identifies the generated guide snapshot. Matching IDs do not account for uncommitted edits. If anything differs, inspect the local scripts, routes and contracts before following a web example.

## Evaluate a brief

Read [the fit guide](docs/START_HERE.md) before committing to an architecture.
Check the merchant count, currency, payment provider and shipping requirements.
For setup, use the current source checkout. The creator is private. Confirm
the ready URLs and run the read-only smoke check before reporting success.

For readiness reviews, see [prior setup evidence](docs/AGENT_BENCHMARK.md#prior-setup-evidence) before scheduling a new agent trial.

## Choose a task

Use [Testing](docs/TESTING.md) to choose checks, isolate test data and report gaps.

For a local product, collection, cart and manual order walkthrough, use [Your first sale](docs/FIRST_SALE.md). Keep demo orders separate from provider payment tests.

For storefront branding, a product material field, minimum order units or a low-stock screen, start with [Task recipes](docs/recipes/index.md). Read only the matching recipe and follow its acceptance checks. Recipes describe changes to implement, not features already installed.

| Task | Command | Confirm |
| --- | --- | --- |
| Inspect this checkout | `npm run --silent doctor -- --json` | Check errors and fixes before installing |
| Edit an isolated demo | `npm run --silent dev:agent -- --json` | Keep attached, wait for ready, use returned URLs |
| Change storefront | `npm run verify --prefix theme` | Open product and add a variant to the cart |
| Change Store API | `npm run smoke -- --session` | Check response fields with the theme consumer |
| Change payment, stock or orders | `npm test` with TEST_DATABASE_URL | Check transaction and retry behavior |
| Change launcher | `npm run test:dev` | Test busy ports, restart and shutdown |
| Verify cart, payment and refund | `npm run test:e2e` in a free checkout | See CONTRIBUTING.md for Chromium setup and .data/e2e diagnostics |
| Validate a complete change | `npm run verify` | Run applicable integration tests separately |

Stop the isolated session with SIGTERM or Ctrl+C. Database changes are discarded.
Never stop a different session to resolve CHECKOUT_BUSY. Use another checkout.

## Entry points

- **Review a release:** [Deployment](docs/DEPLOYMENT.md). Confirm migration ownership, staging evidence and rollback compatibility before any production change.

- **Diagnose a failure:** [Troubleshooting](docs/TROUBLESHOOTING.md). Match the first code and verify the fix before retrying.
- **Run or test it:** Start with [Quickstart](docs/QUICKSTART.md). Find `README.md` and `CONTRIBUTING.md` in the source checkout. Use `sh scripts/quickstart.sh` for the Docker demo, or `docker compose up -d --wait postgres` for source development. `npm run db:migrate` prepares a fresh database. Demo seed is optional and non-destructive on a populated store.
- **Panel:** `src/config/admin-routes.ts` → `src/app/(panel)/` → `src/features/<domain>/` → `src/components/admin/`. `docs/MODULE_RECIPE.md` is the template for new screens; `docs/THEMING.md` covers styling.
- **Storefront or public API:** `theme/src/lib/api.ts` and `theme/src/lib/types.ts` consume `src/app/api/store/`; see `docs/STORE_API.md`. Update matching consumers and smoke assertions when a public shape changes.
- **Order/stock/payment:** read `src/server/db/storefront/storefront-checkout.ts`, `src/server/db/order-status.ts`, and the nearest test in `tests/`. Payment, mail, and storage adapters are under `src/server/services/`.
- **Further context:** `docs/ARCHITECTURE.md` explains why the stack is split this way; `docs/AGENT_WORKFLOW.md` traces a real test-sized change; `docs/AI_PROJECT_CONTEXT.md` inventories behavior.

Install with `npm ci` and `npm ci --prefix theme`. Run `npm run verify` for both
packages or `npm run verify --prefix theme` for the storefront alone.
`npm run test:unit` needs no DB. For `npm test`, set TEST_DATABASE_URL to the
local maintenance database as in CONTRIBUTING.md. The runner creates and
removes an isolated DB. `npm run smoke` is read-only. Use
`npm run smoke -- --demo` only on a disposable local stack. Report
which checks actually ran. Schema edits include generated Drizzle migrations.

## Money

- Money is integer minor units. Do not use floats. Display goes through `formatPrice`.
- Checkout recomputes the total from the database: merchandise minus discount, never below 0, plus the flat shipping fee. The browser sends variant ids and quantities, never a price and never a shipping amount.
- That fee is copied onto the order when it is placed. 0 means free.
- One store charges in one currency, chosen from `src/config/currency.ts`. Switching the setting does not convert old prices or old orders.
- No payment key means checkout refuses the order. Do not save an order that can never be paid. No mail key means the mail is skipped. No storage key means the upload is refused.
- The Stripe webhook is `/api/store/stripe/webhook`. Capture only when the charged amount and currency match the order. A mismatch, or a campaign with no redemption left, leaves the order pending. Count the redemption before the order is marked captured.
- The confirmation email goes out only after that matching capture. Store the result on the order: sent, failed, or skipped. There is no mail queue. Failed stays until someone presses try again.

## Stock

- Checkout writes the order, its lines, the payment attempt, and the stock reservation in one transaction.
- `ordersStore.setStatus` and `expirePendingOrders` return stock inside that same transaction. Stock has no “already returned” flag, so splitting the writes can return the same units twice. `applyStatusEffects` joins the caller’s transaction when it is given one.
- Stock is reserved when the order is placed, not when the card is captured. A line that asks for more units than exist refuses the whole order. Do not clamp the quantity.
- A product with variants sells from the sum of those variants. The product’s own count is sold only when it has no variants. A sale moves the variant, then rewrites the product total.
- Cancelling returns that reservation whether or not the order was paid. A refund returns it only for a captured order, and only once.
- A hand-entered sale picks real variants, takes their price from the database, and moves that stock in the same write. It is already captured.

## Shape

- There is no plugin loader. People extend this by editing the code. Keep vendor-specific integrations behind the existing adapters and webhook boundary.
- Payment, mail, and storage are ready if you want them: Stripe, Resend, and S3-compatible storage (Cloudflare R2, S3, or MinIO). The key names are in `.env.example`. Nothing here requires them. Do not invent keys. Keys in `.env` turn the service on after a restart. No keys, and it stays off.
- `theme/` only talks to `/api/store/*`. It never opens the database.
- One store, one database. Do not add a second tenant.
- Routes are English and have no `/admin` prefix. The list is `src/config/admin-routes.ts`. A page under `src/app/(panel)/` stays thin: parse the URL, load, render.
- Domain code is `src/features/<domain>/`. Panel UI is `src/components/admin/`. Edits are Server Actions in `features/*/actions.ts`. `/api/admin/*` is only order export, media upload, and admin logout.
- A server action and a sensitive query start with `requirePermission()`. The profile page uses `requireAdmin()`. Permission stops at the page. Do not add a per-button layer.
- Do not hard-delete orders or customers. Archive them. The trail is `order_events`. A `cust_*` id never goes in `customer_archives`.
- Row ids come from `newId()` in `src/server/db/ids.ts`. The number the customer sees is a Postgres sequence.
- Panel copy lives in `src/features/<domain>/copy.ts`. Do not hardcode UI text in `src/components/admin/**`.
- New screen layout is Tailwind on the component. Do not add a file under `src/styles/admin/` for something a utility can say. The files that stayed, and why, are in `docs/THEMING.md`.
- ESLint `max-lines` is 300. A new exemption belongs in `eslint.config.mjs` with a reason.
- `src/server/db/` does not import from `features/`. ESLint rejects direct imports; map database records in the feature layer.

A different page, layout, or copy style is fine. The lines above are not.
