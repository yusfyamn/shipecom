# Admin panel — theme

Color comes from one file only:

[`src/styles/admin-theme/palette.css`](../src/styles/admin-theme/palette.css)

Page background, body text, and borders (`--bg-*`, `--fg-*`, `--border-*`) read that palette through `neutral-base.css`. Shell, brand, and buttons read it directly. A second gray scale in `theme.css` drifts from this file the moment the palette changes, so I keep the grays here.

| Variable | Purpose |
|----------|---------|
| `--palette-neutral-*` | Gray scale |
| `--palette-shell-bg` | Sidebar + canvas background |
| `--palette-brand-*` | Blue accent (links, focus, auth) |
| `--palette-button-primary*` | Dark primary button |
| `--palette-popover-*` | Dropdown / select (portal) |

Hover and component derivatives: `surfaces.css`, `tags-buttons.css` (usually no direct edits).

After saving, `npm run dev` is enough.

## Store locale and currency (formatting)

Admin number and date formatting follow the active store, not hardcoded locales in components.

- Defaults: `DEFAULT_STORE_MARKET` in [`src/config/store.ts`](../src/config/store.ts), used until store settings load. The currency itself is chosen in Store settings from the list in [`src/config/currency.ts`](../src/config/currency.ts); one store charges in one currency, and the choice does not convert existing prices.
- Runtime: `data-admin-locale` and `data-admin-currency` on `<html>` (set in admin layout and site switcher).
- Helpers: [`src/lib/admin/format/locale.ts`](../src/lib/admin/format/locale.ts) — prefer these over raw `toLocaleString("en-US")`.

Currency symbols in compact stat cards read the same dataset via `getAdminCurrencyCode()`.

## Optional override

1. Copy `palette.overrides.example.css` → `palette.overrides.css`
2. At the end of `admin-theme/index.css`: `@import "./palette.overrides.css";`
3. You may add personal overrides to `.gitignore`

## Writing new styles

I color components with `var(--bg-base)`, `var(--palette-brand-500)`, and the other tokens. A raw hex in a component stays put when the palette changes, so light and dark fall out of step.

New layout and spacing go on the component as Tailwind utilities. I stopped adding files and `admin-*` classes under `src/styles/admin/`. The rules already there are not a backlog to convert. Each one stays because a utility cannot express it: a pseudo-element, a portal rendered on `<body>`, a state matrix, a bare element, a color read off a `data-*` attribute, or a value measured in script. An `admin-*` class with no stylesheet behind it is a marker that rots. A rule only one component needs goes in a CSS file next to that component, the way `orders-list/orders-table.css` and `orders-detail/detail-section.css` do.

- `buttons.css` — layered shadows, `::before` / `::after`, and the hover / active / focus / disabled matrix.
- `portals.css`, `dropdown-menus.css` — menus portaled to `<body>`, so the selector is `html:has(.admin-root)`. Filter-panel choice states live in `dropdown-menus.css` because every list uses them.
- `badges.css` — a pill colored from `data-order-status`.
- `dialogs.css` — one surface instead of stacked card chrome.
- `table-controls.css` — the select column’s width animation and the dashed header drawn with `::after`.
- `segmented-control.css` — the pill positioned from coordinates the component measures, plus the preset pill.
- `form-fields.css`, `primitives.css` — bare `input`, `textarea`, `hr`, scrollbar, and label.
- `filters-search.css` — the expanding search shell, its staggered shadow, and the collapsible driven by `--collapsible-panel-height`.
- `list-toolbar.css` — the tab state matrix and its `::after` sheen.
- `list-bulk.css` — the bulk-bar button matrix.
- `date-range.css` — the calendar popover is portaled and restyles React Aria’s own classes.
- `shell/layout-chrome.css` — locks scroll on `html:has(.admin-root)`, which no component can hang a utility on.
- `base/fonts.css`, `base/typography.css` — `@font-face` and the `.admin-root` body type.
- `sidebar-*.css`, `neutral-*.css` — nav chrome and color tokens. The hover pill bleeds past the row through `::before`.

Intentional exceptions: primary toolbar white text, calendar (`date-range.css`), login auth shadows.

## Dark mode

The panel has two themes. The choice lives in the user menu (Light / Dark), is
stored under `shipecom-admin-theme`, and defaults to light. It is applied as
`data-admin-theme="dark"` on `<html>` — on the document element, not `.admin-root`,
because menus, the date popover and tooltips portal onto `<body>` and would
otherwise miss it. `dark:` utilities resolve against that attribute.

Dark is not a second stylesheet. [`palette-dark.css`](../src/styles/admin-theme/palette-dark.css)
redefines the `--palette-*` values only, with the neutral scale reversed (0 is
the darkest surface, 950 the lightest text), so `neutral-base.css` and
`surfaces.css` keep working unchanged. [`dark-tokens.css`](../src/styles/admin-theme/dark-tokens.css)
restates the few tokens that encode light rather than color: shadows, the
button sheen, the focus ring, and the status chips.

A new component follows the dark theme on its own when it colors itself with a
token (`var(--bg-base)`, `var(--fg-subtle)`, `bg-(--bg-base)`). A raw hex,
`bg-white`, or Tailwind's own `neutral` scale stays light when the rest of the
panel goes dark. A color that cannot be derived from the existing tokens
belongs in `palette.css`, with its dark value in `palette-dark.css`, so both
themes change in one place.
