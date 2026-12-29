# Testing

Choose checks by the behavior you changed. Start with the fastest relevant test and finish with a shopper or staff action that proves the change works.

## Choose a check

Run commands from the project root. Use [Quickstart](QUICKSTART.md) for prerequisites. In a fresh idle checkout, install both packages with `npm ci` and `npm ci --prefix theme`. These commands replace installed dependencies. Keep builds and installs separate from a running demo.

| Change | First check | Evidence to collect |
| --- | --- | --- |
| Filters, money, options or expiry | `npm run test:unit` | Boundary cases and invalid inputs |
| Storefront UI | `npm run verify --prefix theme` | Selected size and cart quantity survive reload |
| Panel or shared types | `npm run verify` | Authorized staff can save and reopen the change |
| Store API | `npm test --prefix theme` | Compare actual response fields and run session smoke |
| Orders, payments, stock or migrations | `npm test` | Isolated database tests and relevant browser flow |
| Local launcher | `npm run test:dev` | Port conflicts and session cleanup |
| Checkout and refund UI | `npm run test:e2e` | One capture and one stock restoration |

The root verify command runs lint, type checks, unused-code checks, a Next.js build and theme verification. Run the root unit, database and browser suites separately. The theme has its own test script. Running `npm test` without the theme prefix starts database tests.

## Check a running demo

Wait for the launcher's ready message. From a second terminal in the same folder, run the read-only smoke check.

```sh
npm run smoke -- --session
```

It uses the current session URLs, including reassigned ports. If the session is missing, see [Troubleshooting](TROUBLESHOOTING.md). Avoid `--demo` on shared data. That mode creates a customer and can create an order when payments are configured.

For a visual change, repeat the relevant [first sale](FIRST_SALE.md) steps on mobile and desktop. Record the exact variant, quantity and price. A passing smoke check cannot verify layout.

## Test a database change

Use a dedicated local PostgreSQL instance. The runner requires a maintenance database named `postgres` on loopback, with no query string or fragment. The role must be able to create databases. Never point a local tunnel at a remote database for these tests.

For a disposable checkout with the default Compose credentials and port, run the following in a POSIX shell.

```sh
docker compose up -d --wait postgres
TEST_DATABASE_URL=postgresql://shipecom:shipecom@127.0.0.1:5433/postgres npm test
```

If your local settings differ, provide your own TEST_DATABASE_URL privately. The runner creates a random test database, applies migrations, runs the tests serially and drops the test database during cleanup. No manual seed is required. Leave the maintenance database intact.

- Stock and variant changes belong in `tests/stock.test.ts` and `tests/catalog-variants.test.ts`.
- Payment and manual order cases live in `tests/checkout-payment.test.ts` and `tests/hand-sale.test.ts`.
- Authentication changes need `tests/owner.test.ts` and `tests/sessions.test.ts`.

For schema edits, generate a migration with `npm run db:generate -- --name descriptive_change`. Review SQL and snapshots before testing. A fresh database only proves the empty install path. Rehearse upgrades on a separate restored copy using the [deployment guide](DEPLOYMENT.md).

## Exercise checkout in Chromium

Use an idle, separate checkout. Provide an installed Chromium executable through E2E_BROWSER or install the browser once with `./node_modules/.bin/playwright-core install chromium`. The runner also detects Brave on macOS.

```sh
npm run test:e2e
```

The launcher starts disposable services and seeds a fresh database. The browser suite uses a simulated payment session, submits checkout through the local API, sends the signed event twice and records a refund in the panel. Check the step log in `.data/e2e/<timestamp>/steps.json`. Review screenshots for sensitive data before sharing.

Keep the simulation flags confined to the test launcher. Verify real provider delivery separately in Stripe test mode. Never report a real payment or refund based on the local suite.

## Verify API and documentation changes

In the source repository, review changes to the [Store API](STORE_API.md) and the consumer contracts together. Regenerate the specification only after an intentional contract change.

```sh
npm run openapi
npm run test:discovery
```

The discovery checks compare generated files and route coverage. Also exercise changed handlers with the database suite or a disposable demo. For changes to the project creator, run `npm run test:cli`.

If the sibling landing workspace is present, sync and verify the published files after reviewing your source changes.

```sh
npm run discovery -- --landing
npm run discovery -- --landing --check
npm run verify --prefix ../landing
```

Generated stores omit the creator, OpenAPI generator and discovery scripts. In a generated store, use the theme tests, API probes and relevant database checks. Report the missing repository checks explicitly.

## Agent prompt

```text
Read AGENTS.md and docs/TESTING.md. Inspect the diff and select checks for the changed behavior. Start with the smallest relevant check. Reuse an active demo only for read-only session smoke. Do not replace dependencies or build in that running checkout. Use only confirmed disposable local data for write tests. If prerequisites are missing, report the blocked check. Do not deploy or contact a live payment provider. Report each command, result, observed behavior and remaining gaps. Redact credentials and customer data.
```
