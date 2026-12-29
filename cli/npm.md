# shipecom

Create a self-hosted TypeScript store with an Astro storefront, a Next.js admin, a Store API and PostgreSQL.

## Start a local store

Use Node.js 22.23.4+ and npm 9.6.5+. Start Docker or use the embedded database as a non-root user on macOS or Linux (arm64 or x64).

```sh
npx shipecom
```

This creates a new `my-store` folder, installs dependencies and starts a demo with sample products. Existing folders are never overwritten. Follow the URLs printed in your terminal. Press Ctrl+C to stop the demo. Code edits persist, demo database changes do not.

## Choose a folder or generate files only

```sh
npx shipecom coffee-shop --no-start
cd coffee-shop
npm run dev:agent
```

For automation use `--json`. Ask your coding agent to read `AGENTS.md` first. The generated project includes a README, task recipes, an OpenAPI specification and deployment instructions. Use separate credentials and a persistent database for production.

MIT license.
