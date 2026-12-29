# Why I skipped a plugin API

- **Status:** This is the choice I shipped with (Oct 2026). It is context, not a lock. If your store needs a different extension story, you can build one.

## The choice

There is no plugin loader, no hook registry, no module manifest, no dynamic import of third-party code. The core is a modular monolith you extend by editing it.

I wanted a local engine a person can read end to end. A plugin API freezes the insides, because every internal function becomes a public promise, and the community splits onto that surface instead of improving the store. shipecom is not an open-source Shopify and it does not have an app marketplace.

## Where I would extend it

| What you want | Where I would put it |
|---|---|
| A different storefront | Replace the Astro app in `theme/`. It talks only to `/api/store/*`, never to the database, so the engine does not have to know about the theme |
| A different payment, mail, or storage vendor | Implement the small interface in `src/server/services/` (`payment.ts`, `mailer.ts`, `storage.ts`). The rest of the code does not name the vendor |
| A new panel screen | The path in `docs/MODULE_RECIPE.md`: `features/<domain>/`, `components/admin/<domain>-*/`, a route in `src/config/admin-routes.ts` |
| Branding and policy copy | The owner edits `store_settings` in the panel (brand, contact email, featured collection, shipping and returns copy). `GET /api/store/settings` serves it. The store currency is chosen there too, one per store, from `src/config/currency.ts`. It does not convert prices. `theme/src/lib/store.ts` is fallback defaults. Panel strings live in `src/features/<domain>/copy.ts` |
| A service you can turn off | An environment variable. When the keys are missing, the feature steps aside: checkout refuses an unpaid order, mail is skipped, uploads are refused |

Roles live in the `roles` table: a name plus the panel areas it opens. Each person in `staff` holds one role. `owner` is built in and holds every area. The grant stops at the page. I did not add a second level of “this button, not that button.” The core stays one store and one database, because a second tenant is a different product.
