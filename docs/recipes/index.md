# Task recipes

Choose a change, open the relevant files and verify the result. Each recipe includes a prompt you can give a coding agent in the same checkout.

## Choose a task

- [Rebrand the storefront](brand.md) — Change the wordmark, headline and product button without changing checkout.
- [Add a material field](material.md) — Carry a product attribute from PostgreSQL through the admin and Store API to the product page.
- [Filter orders by units](orders.md) — Add a shareable minimum quantity filter that keeps pagination and totals consistent.
- [Build a low-stock screen](stock.md) — Give staff a read-only inventory view with the existing product permissions.

## Before you edit

Read `AGENTS.md` at the project root. Use a separate working branch and sample data. For live reload, run `npm run dev:agent` from the source folder. Keep that terminal open. Restarting the demo creates a fresh database, so verify saved changes before stopping it.

The paths in each recipe point to existing files unless explicitly described as new. A path starting with `theme/` belongs to the Astro storefront. The panel and API live in `src/`.

## Hand off a task

Copy the prompt from a recipe into a coding agent with access to the checkout. Give it the recipe Markdown for the full acceptance cases. Use one task per change. Ask for the changed files, commands actually run, results and any checks still outstanding.

## Verify a change

Run the smallest relevant check first. Use `npm run verify --prefix theme` for storefront work or `npm run verify` for both packages. Install both sets of dependencies first. For integration tests follow `CONTRIBUTING.md` and use an isolated local PostgreSQL maintenance URL. Use a free checkout for browser tests.

A successful build alone cannot confirm a merchant can save a change. Reopen the affected screen and check the result with sample data.
