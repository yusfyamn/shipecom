# Build a low-stock screen

Add a read-only staff page at `/low-stock` for published products with five or fewer units available. Show each low-stock size separately.

## Agent prompt

```text
Read AGENTS.md and docs/recipes/stock.md. Build a read-only /low-stock panel screen using the products permission and existing list conventions. Include published, unarchived variants with stock at or below 5. Use product stock only when there are no variant rows. Test pagination, threshold boundaries and denied access. Do not reserve stock, add a table or expose a public route. Report checks and changed files.
```

## Decide what counts

| Sample product | Available stock | Rows shown |
| --- | --- | --- |
| Tee with S and M variants | S 0, M 7 | S only |
| Cap without variants | 5 | Cap |
| Cap without variants | 6 | None |
| Archived or draft item | 1 | None |

Use the saved stock quantity. Do not subtract pending orders again. The checkout flow already reserves stock. A zero-stock variant is still useful to staff.

## Build the query

Inspect the products and product variants tables in `src/server/db/schema/index.ts`. Follow the paging conventions in `src/server/db/catalog/catalog-products-query.ts`. Create a new read-only store under `src/server/db/catalog/`.

Use a left join from products to variants. Choose product stock only when the joined variant ID is null. Filter published, unarchived records before counting and paging. Order by available units, product ID and variant ID for stable ties. Return the product ID, variant label, SKU and available units. Count the same rows the table shows.

## Wire the panel

1. Create a feature loader in a new `src/features/low-stock/` folder. Begin with `await requirePermission("products")`. Use the same check for any sensitive query entry point. Keep UI labels in the feature copy file.
2. Follow `src/app/(panel)/products/page.tsx` for the new page. Parse the page number, call the loader and render the list. Reuse existing pagination and product edit links.
3. Register the route in `src/config/admin-routes.ts` and the item in `src/config/admin-nav.ts`. Follow the existing products permission mapping. Do not create a new role or a Store API endpoint.

## Verify the result

Add isolated database tests for the table above. Configure the local test database following `CONTRIBUTING.md`, then run the checks.

```sh
npm test
npm run verify
```

Open the page as a staff member with product access. Verify the empty state, a second page and a product link. With a role lacking product access, check both navigation visibility and direct URL access. Confirm that refreshing the screen leaves all stock values unchanged.
