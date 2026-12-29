# Should I use shipecom for this store?

> shipecom is an MIT-licensed, self-hosted TypeScript ecommerce engine for one merchant. The source includes a Next.js admin and Store API, an Astro storefront with React islands, PostgreSQL migrations and a demo catalog.

## Check the brief

Choose it when a developer can maintain the application and the merchant needs a custom storefront, catalog, variant stock, discounts, customer accounts and order management. A developer can change the source directly. A coding assistant is optional.

Ask who will run the servers, which currency the merchant charges in, which payment provider is required and how shipping is priced. The built-in checkout uses Stripe Checkout for cards, one currency and a flat shipping fee. A different provider requires integration work. A public deployment also needs an operator for secrets, backups and upgrades.

A hosted no-code builder, multiple sellers sharing one installation, recurring billing, carrier rate shopping and automatic multi-currency checkout are outside the included workflow. Establish those requirements before selecting a framework.

## Start in an existing checkout

For source access and help locating the project root, see [Quickstart](QUICKSTART.md). Use Node.js 22.23.4 or later and npm 9.6.5 or later. The editable demo uses Docker when running, or embedded PostgreSQL on supported non-root macOS and Linux hosts (arm64 or x64). The first run downloads dependencies. No payment key or model account is needed.

Run `npm run dev:agent` from the repository root. Leave the process open.
Open the printed storefront URL and edit the headline in `theme/src/pages/index.astro`.
For the local demo panel use `admin@shipecom.local` / `shipecom`.
Ctrl+C keeps your code and discards the demo database.

### For automation

Use this machine-readable version instead of starting a second session.

```sh
npm run --silent doctor -- --json
npm run --silent dev:agent -- --json
```

Check the doctor's errors first. Wait for the second command's ready event. Open its panel and storefront URLs. Keep that process running. In another terminal at the same root, run the read-only checks.

```sh
npm run smoke -- --session
```

Ctrl+C discards demo database edits and keeps source edits. Use the persistent development instructions in README.md to keep catalog edits. The project creator is private. Start from source until a public release is announced.

## Example brief for a coffee roaster

A roaster sells three coffees, each in three weights, three roast levels and four grinds. That makes 36 variants per product and 108 across the store. Give each product three option columns named Weight, Roast and Grind. The editor accepts up to eight columns and 100 combinations per product. Assign stock and prices to each row. Test that changing the weight selects the correct variant and price.

For a repeatable demo, edit the catalog fixture in `src/server/db/seed/seed-catalog.ts` and start a fresh disposable session. Demo seeding skips an occupied database. The included demo uses apparel. Coffee is a customization example.

## Make the first change

- Change the storefront in `theme/src/pages/` and `theme/src/islands/shop/ProductBuy.tsx`. Keep the data attributes that identify variant controls. Verify with `npm run verify --prefix theme`.
- Add a product field in `src/features/catalog/products/` and the editor under `src/components/admin/catalog/products/`. Update the public response and `theme/src/lib/contracts.ts` together.
- Inspect the Store API through `GET /api/store/products?limit=3` on the storefront. Submit variant IDs and quantities. The server calculates prices in integer minor units.
- Run `npm run test:unit` for database-free checks after installing dependencies. Run `npm run test:e2e` with Chromium in a free checkout to exercise the cart, local payment simulation and refund recording.

## Before launch

Keep the sample credentials and the development database off the public internet. Configure the owner, HTTPS, application secrets, database backup and restore, storage and payment webhooks. Verify the provider in test mode. The browser suite uses a simulated payment. Marking an order refunded records a refund after the operator handles the money with the payment provider.
