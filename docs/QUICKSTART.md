# Quickstart

Run VÄRN, the sample shipecom store, on your machine. Change a product in the admin panel and see it update in the storefront.

## Before you start

Clone the repository or [download the source ZIP](https://github.com/yusfyamn/shipecom/archive/refs/heads/main.zip) and extract it.

Open the folder containing `AGENTS.md`, `package.json` and `theme/` in your terminal or coding editor. Run all commands from this folder. You need **Node.js 22.23.4+** and **npm 9.6.5+**.

Start Docker, or use the embedded PostgreSQL launcher on macOS or Linux (arm64 or x64, non-root). The first run downloads dependencies. You can browse and edit products without Stripe keys or an AI account.

## Start the store

Run this command in the project root, or give the prompt to your coding agent.

```sh
npm run dev:agent
```

```text
If this workspace does not contain shipecom, clone https://github.com/yusfyamn/shipecom.git into a new directory and open it. Read AGENTS.md and check my environment. Start the editable demo, keep it running and verify it with the session smoke check. Give me the storefront and admin URLs. Do not use an existing database.
```

When the store is ready, the terminal prints two addresses. For example, you might see **Storefront** at `http://127.0.0.1:4322` and **Panel** at `http://127.0.0.1:3000/login`. Open the addresses printed by your session and keep the process running. Ports can change if another app is using them.

> **Temporary database.** Ctrl+C stops the store and discards demo data. Your code edits stay on disk.

## Explore the demo

1. In **Storefront**, open Shop and choose the Acid wash sweatshirt. Select a size and add it to your cart.
2. In **Panel**, sign in with the local demo credentials printed by the launcher. Open **Dashboard** to see the sample orders and sales.
3. In **Products**, open the same sweatshirt. Change its price, save and refresh the storefront product page. Check the same size again.

Online payments require Stripe. Keep the demo database and login private.

## Make your first edit

Open `theme/src/pages/index.astro`. Find the home page headline and replace the text inside the existing heading with the following line.

```html
Everyday pieces.<br />Made to last.
```

Save the file and open the storefront home page. The new headline should appear without restarting the server.

For a change with a coding agent, try this prompt in the same checkout.

```text
Read AGENTS.md. Change the product button to “Add to bag”.
Keep the selected size and quantity. Verify the cart on mobile and desktop.
```

## Verify the setup

In a second terminal, run this from the same folder while the store is running. It checks both servers and the catalog without placing an order.

```sh
npm run smoke -- --session
```

If startup fails, run the environment check and [look up the first error](TROUBLESHOOTING.md) before retrying.

```sh
npm run doctor
```

Next, follow [From zero to your first sale](FIRST_SALE.md) to publish a product and record a manual demo order.

## Keep your data

For a persistent local demo, stop the editable session first. With Docker Compose v2 and OpenSSL installed, run this in a dedicated local checkout.

```sh
sh scripts/quickstart.sh
```

This starts a separate store. It does not import temporary session data. Stop it with `docker compose down` to retain the database volume. Review the [deployment guide](DEPLOYMENT.md) before hosting a real store.
