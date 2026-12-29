# Deployment and database upgrades

Deploy the Astro storefront and Next.js engine as two Node services backed by PostgreSQL. Rehearse on staging with a separate database before switching traffic.

## Plan the release

The storefront serves shoppers and forwards `/api/store/*` to the engine. The engine runs the admin panel and Store API. Keep the admin behind private access and allow the storefront server to reach the engine. Terminate HTTPS at the public edge.

The examples use two processes on one host behind a reverse proxy. Replace `https://shop.example.com` with the target origin. In separate containers, use the engine's private service address instead of loopback.

Never expose the local Compose stack or reuse its database password. Keep `LOCAL_DEMO`, `SEED_DEMO`, `MARKETING_EMBED`, `PAYMENT_SKIP_SESSION` and `SKIP_DB_PUSH` unset. The quickstart and agent launchers are for local demos only.

## Configure each service

| Setting | Where | Purpose |
| --- | --- | --- |
| `PUBLIC_SITE_URL` | Theme build | Public HTTPS origin for canonical URLs |
| `API_BASE_URL` | Theme runtime | Internal engine origin, without a path or trailing slash |
| `DATABASE_URL` | Engine and database jobs | Private PostgreSQL connection for this environment |
| `ADMIN_SESSION_SECRET` | Engine runtime | Random persistent secret shared across replicas |
| `STOREFRONT_URL` | Engine runtime | Public storefront origin for payment redirects |
| `STRIPE_SECRET_KEY` | Engine runtime | Enables checkout |
| `STRIPE_WEBHOOK_SECRET` | Engine runtime | Verifies deliveries for the configured endpoint |

Inject secrets through the hosting platform. Keep them out of build arguments, browser code, logs and agent prompts. Use separate credentials for staging and production.

For order confirmations, set `RESEND_API_KEY` and `MAIL_FROM`. For uploads, set `S3_BUCKET`, `S3_ACCESS_KEY_ID`, `S3_SECRET_ACCESS_KEY`, `S3_ENDPOINT` and `S3_PUBLIC_URL` on the engine. Check `S3_REGION` against the provider. Existing media URLs work without uploads.

## Build both services

Use a clean release checkout with Node.js 22.23.4 or later and npm 9.6.5 or later. Run from the repository root. Keep the full dependencies available to the migration and owner jobs.

```sh
npm ci
npm ci --prefix theme
npm run build
PUBLIC_SITE_URL=https://shop.example.com npm run build --prefix theme
```

Expect `.next/` and `theme/dist/server/entry.mjs`. Rebuild the theme when its public origin changes.

**Docker builds** use separate build contexts at the repository root and `theme/`. Build the storefront image from the repository root with its public origin.

```sh
docker build --build-arg PUBLIC_SITE_URL=https://shop.example.com -t shipecom-theme ./theme
```

Verify the generated canonical URL before launch.

## Choose a migration path

Back up PostgreSQL before upgrades. Restore into a separate database and verify representative orders and customer records. Back up uploaded media separately. Stop if the target, schema history or restore procedure is unclear.

### New or migration-managed database

With the intended DATABASE_URL injected into the release job, run once per release.

```sh
npm run db:migrate
```

A nonzero exit blocks rollout. In the engine image, the entrypoint migrates on boot by default. If a release job owns migrations, set `DB_SCHEMA_MODE=skip` on the app containers. The source command `npm run start` does not invoke the Docker entrypoint.

### Older database created with db:push

Existing tables may lack migration history. Do not replay the initial migration or mark migrations applied without comparing schemas. Rehearse the previous `DB_SCHEMA_MODE=push` workflow on a backed-up staging copy. Use `skip` only when the schema is already current and managed separately.

Resolve customer emails that differ only by case before creating the case-insensitive unique index. Keep `npm run db:seed` for empty demo stores.

## Create the first owner

For a new database, run this in a trusted Bash shell after migration. Export the intended DATABASE_URL privately. Replace the example email and use a unique password of at least 15 characters. The operator enters it directly.

```bash
read -rs -p "Initial password: " owner_password
printf '%s' "$owner_password" | npm run owner:create -- owner@example.com
unset owner_password
```

Expect `Owner created.` The command refuses to replace an existing owner. For upgrades, verify the named owner can sign in. When retiring a legacy built-in login, create the owner first and rotate the session secret to invalidate earlier sessions. Confirm demo login fails.

## Start and probe

Run each process under a service manager with its own runtime settings. Start the engine at the repository root.

```sh
PORT=3000 npm run start -- --hostname 127.0.0.1
```

Start the storefront from the same release in a separate process.

```sh
cd theme
HOST=127.0.0.1 PORT=4322 API_BASE_URL=http://127.0.0.1:3000 node dist/server/entry.mjs
```

Route public traffic to the storefront on port 4322. From the host, compare the engine response with the same request through Astro.

```sh
curl -fsS 'http://127.0.0.1:3000/api/store/products?limit=1'
curl -fsS 'http://127.0.0.1:4322/api/store/products?limit=1'
```

Both responses should contain an items array. An empty catalog is valid. If only the second request returns 502, check API_BASE_URL and connectivity from the theme process. Open `/shop` through the target HTTPS origin and inspect the canonical link. Review `theme/src/lib/content.ts`, branding, currency, shipping fee and product images.

## Verify payments

**Local simulation.** The browser test launcher sets `PAYMENT_SKIP_SESSION=1`. With a configured key, the payment adapter returns `about:payment` without contacting Stripe. A passing browser test covers the local simulation only.

**Staging.** Leave `PAYMENT_SKIP_SESSION` unset. Start in Stripe test mode on staging. Configure the public storefront endpoint below for `checkout.session.completed`. The Astro proxy forwards the raw body and signature to the engine. Use the signing secret for this endpoint and mode.

```text
POST https://shop.example.com/api/store/stripe/webhook
```

1. Add a published variant to the cart and complete a test card checkout.
2. Confirm the return URL uses the storefront origin. Check the event delivery and the matching order in the panel.
3. Compare the amount, currency and paid status. A successful webhook response alone does not prove capture. The handler acknowledges unrelated events too.

For `invalid signature`, check the endpoint secret, original request body, Stripe-Signature header and server clock. If payment succeeded but the order is unpaid, reconcile the original session before attempting another payment.

Checkout stays closed without the API key. Before accepting real payments, configure the live key and matching live endpoint secret together. Marking an order refunded in the panel only records state. Issue the actual refund through Stripe.

## Pending orders and stock

Checkout reserves stock before payment. Orders with both order and payment status still pending after 24 hours become eligible for cancellation and stock release. The Node engine checks at startup and every hour. Opening Orders or Payments also triggers a check. The threshold is not an exact cancellation time.

If a reservation persists past the next sweep, compare both statuses and check engine uptime and database access. If Stripe shows a payment, reconcile the original session and webhook delivery before making changes. Never manually increment stock to compensate for a pending reservation.

## Release checklist

Review these checks for each release. The browser clears the checklist on reload.

- Confirm the release revision, environment and migration owner.
- Verify a restore for upgrades and record the previous service versions.
- Sign in as the named owner and confirm demo access fails.
- Check HTTPS, canonical URL, product images and both API probes.
- Confirm a variant reaches the cart with the expected price and shipping.
- Confirm `PAYMENT_SKIP_SESSION` is unset on the deployed engine.
- Match a Stripe test delivery to a paid staging order or explicitly keep checkout closed.
- Confirm the operator approves the traffic switch and rollback plan.

## Roll back safely

If migration, login or checkout verification fails, hold traffic on the known working release. If traffic already switched, pause new writes and record affected order IDs and payment sessions privately.

Revert both services to the previous revision only if it supports the current schema. Otherwise keep writes paused and review a forward fix or tested recovery plan with the database owner. Restoring an old snapshot can erase newer orders. Reconcile writes and Stripe events before reopening checkout. Repeat the probes and owner check.

## Agent prompt

```text
Review this shipecom release without making changes. Read docs/DEPLOYMENT.md, both Dockerfiles, scripts/docker-entrypoint.sh and theme/astro.config.mjs. Identify the target environment, public and internal origins, build-time variables, migration owner and rollback constraints. Report each release check as verified, failed or unknown with redacted evidence. Never print secrets. Do not deploy, migrate, create users, take payments or switch traffic. List blockers and the next safe check for the operator.
```
