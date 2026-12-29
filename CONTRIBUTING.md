# Contributing to shipecom

Start with the [editable local demo](README.md#try-it-locally). Use Node.js
22.23.4+ and npm 9.6.5+. The launcher can use Docker or embedded PostgreSQL
on supported hosts. For a persistent database, see the
[development setup](README.md#persistent-local-development).
The engine and Astro theme have separate lockfiles.

## Pick a first change

- **A panel screen:** follow the [module recipe](docs/MODULE_RECIPE.md).
- **Checkout, stock or orders:** start with the invariants in
  [AGENTS.md](AGENTS.md), then look for the closest test in `tests/`.
- **A storefront integration:** start with the [Store API](docs/STORE_API.md),
  then see the Astro client in `theme/src/lib/api.ts`.
- **Docs or setup:** try the instructions from a fresh checkout. Report the OS,
  the command, and the first actionable error. Leave credentials out of logs.

If you are not sure a behavior is a bug, describe what you expected and what
actually happened. Bigger changes that affect the payment or storage model
benefit from an issue describing the intended behavior before a large patch.

## Checks

Use [Testing](docs/TESTING.md) to select checks by change.

From the project root:

```sh
npm run test:unit     # filter, money and timer tests; no database
npm run verify        # engine and theme lint, types, builds, Knip and theme tests
docker compose up -d --wait postgres
TEST_DATABASE_URL=postgresql://shipecom:shipecom@127.0.0.1:5433/postgres npm test
```

The example uses the Compose development credentials. The test runner accepts
a local maintenance URL ending in `/postgres` without query parameters. Supply it
in the shell with a role that can create databases. Each run creates a random
database, migrates it, runs the suite and drops that database on exit. It never
uses the application's DATABASE_URL as the test target. No manual seed is needed.

For Store API, Docker or storefront changes, try `sh scripts/quickstart.sh`.
`npm run smoke` makes read-only requests. On a disposable local demo only,
`npm run smoke -- --demo` also checks cart and checkout and creates a customer.
Use test payment credentials only. A configured provider can create an order.
If you remapped ports, set `SMOKE_BASE_URL` and `SMOKE_PANEL_URL`.

For a schema change, edit `src/server/db/schema/`, run
`npm run db:generate -- --name descriptive_change`, review the generated SQL, and include the migration
and snapshot. Check that `db:migrate` works both on an empty test database and
from the previous schema. Use `db:push` only for local prototyping or for a
deliberate older installation strategy; it does not produce a migration.

In the pull request, summarize the user-visible change, note any schema or API
impact, and list the checks you ran. Include screenshots when they make a UI
change easier to review. Commit only source and generated artifacts the project
needs, never `.env`, build output, or database files.

## Browser checks

Use a separate checkout with no running dev session. Run `npm ci` and install
Chromium once with `./node_modules/.bin/playwright-core install chromium`.
Alternatively set E2E_BROWSER to an installed Chromium executable. On macOS
the runner also detects Brave in Applications. Run `npm run test:e2e`.

The launcher provisions a disposable seeded database and local servers. Only
this mode sets a synthetic payment key, a random webhook secret and the existing
payment-session stub. The runner exercises two viewport sizes, submits checkout
via the local API, delivers a signed test event twice, signs in to the panel and
records a refund. No provider payment or real refund is performed. Do not expose
the test servers or reuse test settings in a deployed environment.

Each run saves step names to `.data/e2e/<timestamp>/steps.json`. Browser failures
outside sign-in attempt a masked layout screenshot. Review artifacts before sharing.
To compare coding agents, follow [the evaluation guide](docs/AGENT_BENCHMARK.md).
