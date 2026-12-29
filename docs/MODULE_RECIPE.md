# How I add a panel screen

Every list in the panel ended up the same shape. This is the path I copy. Orders is the reference. Catalog is the second proof. Discounts already exist as the campaigns module.

You can add a screen differently. If you follow this path, it will sit next to orders without a new folder convention.

I have not built `npm run new:module`. Campaigns, reviews, and abandoned carts were copied by hand after orders, and the shape survived. A generator is worth it when the next screen is real, not before.

## The shape

| Layer | Location | What lives there |
|---|---|---|
| Page | `src/app/(panel)/<module>/page.tsx` | Parse the URL, load, render. About 15 lines |
| Domain | `src/features/<module>/` | `queries.ts`, `actions.ts`, `filters.ts`, `copy.ts`, list types, form models. I keep JSX out of here, except four server loaders (`product-page.tsx`, `category-page.tsx`, `collection-page.tsx`, `campaign-page.tsx`) that check the session, load, and render a form |
| UI | `src/components/admin/<module>-list/` (and `-detail/` when there is a detail page) | List, toolbar, table, dialogs, the controller |
| Shared list behaviour | `src/features/list-kit/` | URL filters, pagination, row selection, bulk bar |
| Data | `src/server/db/<module>-store.ts` | Drizzle queries. This is where SQL lives |

## The steps I take

1. **Table first.** Add it in `src/server/db/schema/`. Money is integer minor units, because floats drift. If the row has a life (open, archived, cancelled), I archive it instead of deleting it, so the history stays. Ids come from `newId()` in `src/server/db/ids.ts`. `Date.now()` alone collides when two requests land in the same millisecond.
2. **Store.** `src/server/db/<module>-store.ts` with the reads the list needs: one paged query, one summary query.
3. **Domain slice** in `src/features/<module>/`:
   - `filters.ts` — URL params, defaults, and the parse / href helpers
   - `queries.ts` — the page loader, starting with `requirePermission()` (or `requireAdmin()` when being signed in is enough)
   - `actions.ts` — a Server Action per edit, each starting with the same check
   - `copy.ts` — every string the screen shows, rendered as `{copy.key}`
4. **UI.** Copy the closest screen and rename it.
   - A full list starts from `src/components/admin/orders-list/`
   - A short catalog-style list starts from `src/components/admin/catalog/`
   - I keep the split: `admin-<module>-list.tsx`, one `use-<module>-list-controller.ts`, the table, the bulk bar, the filter menu, the stat cards
   - The toolbar is `AdminListToolbar` plus list-kit actions (`ListToolbarFilterDropdown`, `ListToolbarDateRange`, `ListToolbarSelectTab`, and the rest)
   - Selection is `ListSelectSlot` and `ListTableSelectShell`
   - Spacing is Tailwind on the component. Shared admin CSS is explained in `docs/THEMING.md`; a rule only this screen needs sits in a CSS file next to the component
5. **Route and nav.** Add the path to `src/config/admin-routes.ts` and the entry in `src/config/admin-nav.ts`. The sidebar only renders that list.
6. **Page.** A thin `page.tsx` that parses params, calls the loader, and renders the list.
7. **Check.** `npm run verify`. If the screen touches checkout, orders, or money, I extend `scripts/smoke-store.mjs` so the smoke job still covers it.

## Choices I keep making, and why

Navigation, dialogs, and mutations on a list share state. I put them in one controller file (`use-<module>-list-controller.ts`). A hook per concern made me open four files to understand one click. The 300-line lint is a reminder to stay readable, not a reason to split a file that still fits.

The catalog modules repeat `list.tsx`, `table.tsx`, and `filter-menu.tsx` by name only. Their filters and their delete rules differ. Merging them means a configuration prop for every difference, which is a plugin system inside the panel. I share the chrome instead: `components/admin/catalog/row-menu.tsx` for the row menu, `active-bulk-bar.tsx` for a list whose rows are only on or off. A list with its own bulk actions (products, carts) keeps its own bar.

Panel edits are Server Actions. I reach for `/api/admin/*` when the browser needs a real download, an upload, or a webhook. A mutation hidden behind a new admin route is a second way to change the same data.

Vendor names stay inside `src/server/services/`. The rest of the code talks to “payment”, “mail”, and “storage”, so swapping Stripe for another provider is one file.

Visible strings go in `copy.ts`. ESLint warns on hardcoded text in `src/components/admin/**`. That warning exists so a later translation does not mean hunting through JSX.

## A generator, later

After one more screen is built by hand from this path, it is reasonable to codify it as `npm run new:module -- <name>`. Until then, this page plus copy-paste is the generator.
