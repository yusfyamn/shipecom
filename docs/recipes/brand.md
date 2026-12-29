# Rebrand the storefront

Turn the sample apparel shop into Luma Studio. Keep the existing catalog, size selector and cart behavior. This task touches the storefront and store settings.

## Agent prompt

```text
Read AGENTS.md and docs/recipes/brand.md. Rebrand the local sample storefront to Luma Studio with the short mark LUMA, headline “Daily layers.” and button “Add to bag”. Preserve the cart, variant controls and test IDs. Use only demo data. Verify the chosen size and quantity on mobile and desktop. Report changed files, any manual settings step and checks actually run.
```

## Change the name

Set the demo store name to **Luma Studio** under **Settings → Store**. In `theme/src/lib/store.ts`, change the fallback name and short mark. Keep the other keys.

```ts
name: "Luma Studio",
short: "LUMA",
```

The header and footer use `store.short`. The page title uses `store.name`. In `theme/src/lib/settings.ts`, saved settings take precedence over the fallback name. If the tab still shows VÄRN Studio, inspect `GET /api/store/settings` on the storefront origin. Never overwrite saved settings on startup.

## Edit the storefront

1. Replace the headline inside the existing heading in `theme/src/pages/index.astro`. Update the supporting text so it matches the new headline.
2. Change the visible purchase label in `theme/src/islands/shop/ProductBuy.tsx`. Keep `data-testid="add-to-cart"`, the disabled state and the click handler.
3. Check the default description in `theme/src/layouts/Base.astro` and footer copy in `theme/src/components/Footer.astro`. Leave product-specific metadata intact.

## Verify the result

```sh
npm run verify --prefix theme
```

- At 390 px and 1440 px, the header reads LUMA and the browser title includes Luma Studio. Navigation remains usable.
- Pick an in-stock size with at least two units. Add two, reload the cart and confirm the same size, quantity and line total.
- An unavailable variant must remain unavailable. If test data has no sold-out size, report that case as untested.

> The disposable demo loses panel edits on shutdown. Use a persistent local store to verify branding across restarts.
