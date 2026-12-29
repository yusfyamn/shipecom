import { cn } from "@/lib/utils"

export const adminListRowPad = {
 collapsed: cn("border-b border-(--table-row-divider) px-3 py-3 text-body-regular text-(--fg-base)"),
}

/**
 * The row hover. It paints the row, not each cell: a cell-by-cell background
 * transition trails the cursor, worst on the last cell. The cells stay
 * transparent so the row's own background shows through as one piece.
 */
export const adminListRowHover = "bg-(--card-bg-inner) transition-colors hover:bg-(--admin-list-row-hover-bg)"

export function isInteractiveTableTarget(target: EventTarget | null): boolean {
  return isInteractiveRowTarget(target)
}

export function isInteractiveRowTarget(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false
  return Boolean(
    target.closest(
      '[data-skip-row-expand], a, button, input, select, textarea, [role="menuitem"], [data-slot="dropdown-menu-trigger"]',
    ),
  )
}
