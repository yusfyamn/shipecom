# Add a material field

Let staff enter a fabric such as “Organic cotton” once per product. Show it on the product page and omit the label when the field is empty.

## Agent prompt

```text
Read AGENTS.md and docs/recipes/material.md. Add optional product-level material text, limited to 120 trimmed characters. Include the migration, admin create/edit flow, Store API, consumer schema and product page. Preserve existing rows, variant IDs and unrelated metadata. Test save, reload, clear and an old product using an isolated database. Report migration and test results. Never migrate a live database.
```

## Define the contract

Use one nullable text column on products. Keep the field independent of size and color. Accept an empty form value, persist blank input as null and return a string or null in new API responses. During rollout the client must also accept a missing field.

| Input | Stored value | Customer sees |
| --- | --- | --- |
| Existing product | null | No material row |
| "  Linen  " | "Linen" | Material · Linen |
| Spaces only | null | No material row |
| 121 characters | Reject | Previous value |

## Store and edit

1. Add `material: text("material")` to the products table in `src/server/db/schema/index.ts`. Run `npm run db:generate` and review the generated SQL. Apply `npm run db:migrate` only to an explicitly selected disposable database with pre-existing products.
2. Follow `shortDescription` through `src/server/db/catalog/catalog-store.ts`, `src/features/catalog/products/product-form-model.ts`, `src/features/catalog/products/product-page.tsx` and `src/features/catalog/products/product-actions.ts`. Use an empty string for a blank editor. Trim before checking the limit.
3. Add the input in `src/components/admin/catalog/products/form/content-step.tsx` and its label in `src/features/catalog/copy.ts`. Keep the existing permission checks. Review `src/features/catalog/products/product-transfer.ts` so an import without a material column cannot clear an existing value.

## Expose the field

Map the field in `src/server/db/storefront/storefront-catalog.ts`. Extend the product schema in `theme/src/lib/contracts.ts` so parsing preserves the field.

```ts
material: z.string().trim().max(120).nullable().optional(),
```

Render it near the short description in `theme/src/pages/product/[handle].astro`. Use escaped text.

```astro
{product.material && <p>Material · {product.material}</p>}
```

## Verify the result

In the source repository, regenerate the API specification after changing the consumer schema. Run the smoke check in another terminal while the edited demo is running.

```sh
npm run openapi
npm run test:discovery
npm run verify
npm run smoke -- --session
```

Confirm the value survives a panel reload and appears in both the list and detail responses. Clear it and reload again. Test an existing product, a new one and an import. Assert the selected variant and price are unchanged. Add regression coverage for each boundary in the table.
