/**
 * Admin panel surface class names — single source.
 *
 * Design system:
 * - Page background (main column): gray (--bg-subtle); sidebar is separate
 * - Outer card (admin-card): white surface, radius: --card-radius
 * - Inner card (admin-card-inner): raised white box, inset + --buttons-neutral
 * - Card tokens are CSS vars on .admin-root in admin-neutral.css.
 * Edit only those tokens to change corner radius or colors.
 *
 * Usage:
 * adminSurface.card — outer gray wrapper
 * adminSurface.cardInner — inner white area
 * Status badges — AdminStatusChip + status-semantics
 */
export const adminSurface = {
 // ── Page ──────────────────────────────────────────────────────────────────
 // Single padding source (AdminShell → AdminPage, SiteHeader inner row).
 // Do not add px/py on page wrappers — that creates double spacing.
 // Medusa-style gutter: content stays full width up to a fixed cap and
 // centers once the viewport outgrows it. Padding never scales with width,
 // so resizing the window does not reflow the content.
 pageShellX: "mx-auto w-full min-w-0 max-w-[1600px] px-4 md:px-6",
 page: "flex w-full min-w-0 flex-1 flex-col gap-5 py-4 md:py-6",

 // ── Card system (gray outer + white inner) ────────────────────────────────
 /** Outer gray wrapper — all card containers use this */
 card: "admin-card overflow-hidden",
 /** White inner card — content area */
 cardInner: "admin-card-inner",
 /** Inner padding for white card */
 cardBody: "admin-card-body",

 // ── Tabs — light gray actions (Select, Export) ────────────────────────────
 tabs: "admin-tabs inline-flex flex-wrap items-center gap-1",
 tab: "admin-tab inline-flex h-8 shrink-0 items-center justify-center gap-1.5 px-3 text-body-2-medium font-medium whitespace-nowrap [&_svg]:size-3.5 [&_svg]:shrink-0",
 tabActive: "admin-tab--active",
 /** Period / chart / status presets — light segment track */
 tabsSegment: "inline-flex flex-wrap items-center gap-0.5 rounded-[10px] border-0 bg-(--admin-seg-track) p-1 shadow-none",
 tabSegment: "inline-flex h-7 items-center justify-center gap-1.5 rounded-[5px] border-0 bg-transparent px-3.5 text-caption-1-medium whitespace-nowrap text-(--fg-muted) shadow-none transition-[background-color,color,box-shadow] duration-150 hover:bg-(--admin-seg-track) hover:text-(--fg-base) disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-45 [&_svg]:size-3.5 [&_svg]:shrink-0",
 tabSegmentActive: "bg-transparent text-(--fg-base) shadow-none hover:bg-transparent",
 // ── List & inner card ─────────────────────────────────────────────────────
 list: "divide-y divide-foreground/[0.06]",

 // ── Buttons ───────────────────────────────────────────────────────────────
 outlineBtnSm: "admin-btn-outline admin-btn-outline--sm",
 dangerBtnSm: "admin-btn-outline admin-btn-outline--danger admin-btn-outline--sm",
 primaryBtn: "admin-btn-primary",
 primaryBtnSm: "admin-btn-primary admin-btn-primary--sm",
 primaryBtnSuccess: "admin-btn-primary--success",
 secondaryBtnSm: "admin-btn-secondary admin-btn-secondary--sm",

 // ── Pagination ──────────────────────────────────────────────────────────────
 pagination:
 "grid w-full grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-3",
 paginationMeta: "col-start-1 justify-self-start text-xs leading-5 text-(--fg-muted) tabular-nums",
 paginationNav: "col-start-3 flex shrink-0 items-center justify-self-end gap-1.5",
 paginationBtn:
 "inline-flex h-8 items-center justify-center gap-1 rounded-(--button-primary-radius-sm) bg-(--palette-neutral-0) px-3 text-xs leading-none font-medium text-(--fg-base) shadow-(--buttons-neutral) transition-colors hover:bg-(--button-neutral-hover) focus-visible:shadow-(--buttons-neutral-focus) focus-visible:outline-none disabled:pointer-events-none disabled:opacity-40",

 // ── Form controls ───────────────────────────────────────────────────────────
 inputField: "w-full",

 // ── Page title ────────────────────────────────────────────────────────────
 listToolbarActions:
 "admin-list-toolbar-actions ml-auto flex flex-wrap items-center gap-2",
 listBulkActions: "admin-list-bulk-actions flex flex-wrap items-center gap-1.5",
 // The "…" row trigger is 16px and transparent, so it reads as dead space
 // until hovered. A small rounded plate makes the hit target visible.
 listRowActionsTrigger:
 "inline-flex size-7 items-center justify-center rounded-md bg-transparent text-(--fg-subtle) transition-[background-color,color] duration-150 hover:bg-(--palette-neutral-200) hover:text-(--fg-base) data-[popup-open]:bg-(--palette-neutral-200) data-[popup-open]:text-(--fg-base) aria-expanded:bg-(--palette-neutral-200) aria-expanded:text-(--fg-base)",
 /** Bulk selection bar above table — inner card surface, aligned with header */
 listBulkBar:
 "admin-list-bulk-bar flex flex-wrap items-center justify-between gap-3 border-b border-[var(--card-border)] bg-[var(--card-bg-inner)] px-4 py-2.5",
 /** Hide column on mobile (md+ visible) */
 tableColHideMd: "hidden md:table-cell",
 /** Hide column on mobile (lg+ visible) */
 tableColHideLg: "hidden lg:table-cell",
 /** List table header cell. Compact label with a separate background. */
 tableHeadList: "h-10 border-0 bg-transparent px-3 text-[13px] font-medium tracking-tight whitespace-nowrap text-(--fg-subtle) max-lg:h-8 max-lg:px-2 max-lg:text-caption-2-medium",
 /** Actions column — narrow on mobile */
 tableColActions:
 "admin-list-actions-col h-9 w-[4.75rem] whitespace-nowrap px-2 text-right text-body-2-medium max-lg:w-10 max-lg:px-1.5",
 /** Row visible on mobile only */
 tableMobileOnly: "lg:hidden",
 sectionTitle: "admin-section-title",

 /** Date trigger in a toolbar row: sized to its label instead of a fixed width. */
 pageDatePickerCompact: "shrink-0 [&_button.admin-date-range-trigger]:w-auto [&_button.admin-date-range-trigger]:min-w-0",
} as const
