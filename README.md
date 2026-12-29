<!-- creator:start -->
![shipecom dashboard with sales and orders beside a mobile product page in the VÄRN sample store](docs/images/shipecom.png)
<!-- creator:end -->

# shipecom

**Self-hosted ecommerce in TypeScript.** Start with an Astro storefront, a Next.js admin panel and a Store API backed by PostgreSQL. Run the sample store locally, then change the code yourself or ask your coding agent.

[Quick start](#try-it-locally) · [First sale](docs/FIRST_SALE.md) · [Agent guide](AGENTS.md) · [Task recipes](docs/recipes/index.md) · [Store API](docs/STORE_API.md) · [OpenAPI](docs/openapi.json) · [Testing](docs/TESTING.md) · [Deployment](docs/DEPLOYMENT.md) · [MIT](LICENSE)

## Try it locally

If setup fails, [find the first error code](docs/TROUBLESHOOTING.md).

This preview uses a source checkout. If you need access, ask the person who shared the preview for the repository or source archive. Extract the archive if needed. Open the folder containing `AGENTS.md`, `package.json` and `theme/`. The creator is not published on npm.

Start with Node.js 22.23.4+
and npm 9.6.5+ installed. Start Docker or use the embedded database on
non-root macOS or Linux (arm64 or x64).

```sh
npm run dev:agent
```

The launcher checks your environment, installs dependencies and starts a
sample store. Keep the terminal open. No Stripe keys or AI account required.

1. Open the printed **Storefront** URL. Change the headline in
   [theme/src/pages/index.astro](theme/src/pages/index.astro) and save to see it update.
2. Open the printed **Panel** URL and sign in with
   `admin@shipecom.local` / `shipecom` for this local demo only.
3. Edit a price in **Products** and refresh the product page in the store.

Press Ctrl+C to stop. **Code changes stay. Demo database changes are lost.**
Run the same command to restart. For saved catalog edits use the
[Docker demo](#persistent-docker-demo). For setup problems run `npm run doctor`.

## Try a change with your coding agent

Open this folder in Claude Code, Codex or Cursor and try this prompt.

> Read AGENTS.md. Change the product button from “Add to cart” to “Add to bag”.
> Keep the selected size and quantity when adding a product. Verify the cart
> on mobile and desktop and tell me which files changed.

[AGENTS.md](AGENTS.md) maps tasks to source files and tests. The [agent index](llms.txt)
points to setup instructions, API examples and project conventions. The store
itself needs no model key.

<!-- creator:start -->
## Inside the sample store

| Storefront | Product management |
| --- | --- |
| [![VÄRN shop with category and product filters](docs/images/shop.png)](docs/images/shop.png) | [![Admin catalog with SKU, stock, price and publication status](docs/images/products.png)](docs/images/products.png) |

[Open the full dashboard](docs/images/dashboard.png) · [Customize the theme](docs/THEMING.md)
<!-- creator:end -->

## Is it a fit?

[Evaluate shipecom for a client project](docs/START_HERE.md)

Start here for a custom, self-hosted online store with an editable TypeScript
codebase, an admin panel and PostgreSQL. The included checkout uses Stripe Checkout for cards,
one currency per store and a flat shipping fee. Multi-vendor marketplaces,
recurring billing and live carrier quotes require additional engineering.

<!-- creator:start -->
## Create a project from this checkout

With Node.js 22.23.4+ and npm 9.6.5+, run this in the repository root.

```sh
npm run create -- ../my-store
```

This creates a sibling folder and starts the editable demo. Add `--no-start` to
write sources only, without installing dependencies or contacting a registry.
The creator is private. [Local packaging and renaming](cli/README.md)
<!-- creator:end -->

## Persistent Docker demo

From the downloaded or cloned project directory, with Docker running:

```sh
sh scripts/quickstart.sh
```

Requires Docker with Compose v2 and OpenSSL (on Windows, run from WSL with Docker
integration). No local Node.js, Stripe keys, or cloud account are needed. The
first run downloads dependencies and builds both apps, so its duration depends
on your machine and connection.

1. Open the [storefront](http://localhost:4322/shop) to browse the demo catalog.
2. Open the [admin panel](http://localhost:3000/login) and sign in with
   `admin@shipecom.local` / `shipecom` **for this local demo only**.
   The sign-in screen is branded shipecom; the sidebar names your store
   (VÄRN Studio in the demo). Change it under **Settings → Store**.
3. Edit a product under **Products**, then reload its page in the storefront.
   To explore orders without charging anything, browse the demo orders or
   record an in-person sale from the panel. Online checkout requires Stripe.

The script creates a local `.env` if missing, applies migrations, and loads demo
data only if the store is empty. Restarting it preserves existing data. The
Compose ports are loopback-only by default. To stop the apps, run
`docker compose down`; it keeps the Postgres volume.

If a port is busy, set `PANEL_PORT`, `THEME_PORT`, or `POSTGRES_PORT` in `.env`
and rerun. If startup fails, run `docker compose ps -a` and `docker compose logs`.
If an existing `.env` has an empty `ADMIN_SESSION_SECRET`, generate a value with
`openssl rand -hex 32`, put it in `.env`, and retry.

## Develop

The first run installs locked dependencies, starts a disposable PostgreSQL 16,
applies migrations, seeds demo products and starts Next and Astro with live reload.
It prefers a running Docker daemon. On macOS or Linux (arm64 or x64, non-root)
it can instead install a development-only PostgreSQL binary in `scripts/local-db`.
No global install or .env edit is required. Existing app dependencies are refreshed
on first run and when manifests, lockfiles, platform or Node version change.

Use the printed URLs. Stop with Ctrl+C. Source edits persist, **database edits
are discarded**. The launcher supplies its own database URL, session secret and
empty payment, email and storage credentials. Use a separate checkout for each
concurrent session. After a forced kill, check for orphaned processes or containers.

### Agent commands

```sh
npm run --silent doctor -- --json
npm run --silent dev:agent -- --json
# In another terminal in the same checkout
npm run smoke -- --session
npm run smoke -- --session --demo
```

Doctor checks prerequisites and proposes loopback ports without installing
anything. Export PANEL_PORT, THEME_PORT or POSTGRES_PORT to set preferences.
Busy ports are replaced automatically. In JSON mode stdout is newline-delimited
JSON. Wait for the `ready` event and use its `panel` and `storefront` URLs.
The process stays attached. Read the doctor `errors` array for codes and fixes.
Run without JSON for child logs. Smoke with `--session` reads the current
addresses from `.data/dev-session.json`. Only use `--demo` on disposable data.

### Persistent local development

To keep database changes between runs, start only Postgres in Docker:

```sh
docker compose up -d --wait postgres
npm ci
npm ci --prefix theme
npm run db:migrate
npm run db:seed
# Create the first owner as described below before signing in.
npm run dev:all
```

For this manual workflow, follow [first owner setup](docs/DEPLOYMENT.md) after migrations.
Seeding products alone does not enable demo credentials.
Use the printed panel and theme addresses if the preferred ports are busy.
`db:seed` is optional and leaves a populated store alone. The DB commands
default to local port 5433; export `DATABASE_URL` if you change that mapping.
See [Contributing](CONTRIBUTING.md) for what to run before submitting a change.

## Why this architecture?

- **Astro serves the storefront.** Catalog pages render on the server. Interactive
  parts such as the cart and product gallery load their own client code. The
  storefront uses the [Store API](docs/STORE_API.md), so you can replace the
  theme without changing the engine or connecting the theme to Postgres.
- **Next.js runs the admin panel and API.** The panel loads data on the server
  and uses Server Actions for routine edits. The public Store API serves
  storefronts without duplicating every panel action as an HTTP endpoint.
- **One store, one database.** Catalog, orders, stock, and payments stay in one
  engine, with separate modules and a shared transaction where a write needs it.
  Customize it in source; swap payment, email, or storage through adapters.
  See [Architecture](docs/ARCHITECTURE.md) for what these choices cost.

## Make a change with a coding agent

Start with [AGENTS.md](AGENTS.md). Try the
[order-filter walkthrough](docs/AGENT_WORKFLOW.md) to see how to scope a task,
trace the existing code, and verify a change. For a new admin screen, follow
the [module recipe](docs/MODULE_RECIPE.md). For branding or a different
storefront, start with [Theming](docs/THEMING.md) and the Store API.

## Scope and deployment

The engine includes catalog and variant management, orders, payments, customers,
discounts, reviews, abandoned carts, and roles. It uses Postgres and Drizzle, one
currency per store, and a flat shipping fee. Storefront reads work without any
external integrations. Stripe enables hosted checkout, Resend sends order
confirmations, and S3-compatible storage enables media uploads.

The quick start is a local preview. Before exposing a store publicly, read the
[deployment and upgrade notes](docs/DEPLOYMENT.md), including owner setup,
HTTPS, and Stripe test mode.

Contributions are welcome: open a GitHub issue with what you tried, or start with
the [contribution guide](CONTRIBUTING.md). For a potential security issue, see
[SECURITY.md](SECURITY.md).

[MIT license](LICENSE) · Copyright © 2026 Yusuf Yaman
