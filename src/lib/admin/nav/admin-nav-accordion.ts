import { ADMIN_NAV, type AdminNavGroup } from "@/config/admin-nav"
import { isAdminNavLinkActive } from "@/lib/admin/nav/nav-link-active"

export function isSingleRowNavGroup(group: AdminNavGroup): boolean {
  if (group.flat) return true
  return group.items.length <= 1
}

export function orderNavGroups(groups: AdminNavGroup[]): AdminNavGroup[] {
  const singles = groups.filter(isSingleRowNavGroup)
  const accordions = groups.filter((g) => !isSingleRowNavGroup(g))
  return [...singles, ...accordions]
}

const ACCORDION_GROUPS = new Set(
  ADMIN_NAV.filter((g) => !g.flat && g.items.length > 1).map((g) => g.label),
)

export function accordionScopeForGroup(label: string): Set<string> | null {
  return ACCORDION_GROUPS.has(label) ? ACCORDION_GROUPS : null
}

function groupHasActive(pathname: string, hrefs: { href: string }[]): boolean {
  return hrefs.some((item) => isAdminNavLinkActive(pathname, item.href))
}

export function syncAccordionOpenState(
  open: Record<string, boolean>,
  pathname: string,
  onlyIfActiveMatch: boolean,
): void {
  let accordionOpen: string | null = null
  for (const group of ADMIN_NAV) {
    if (ACCORDION_GROUPS.has(group.label) && groupHasActive(pathname, group.items)) {
      accordionOpen = group.label
    }
  }
  if (onlyIfActiveMatch && accordionOpen === null) return
  for (const label of ACCORDION_GROUPS) {
    open[label] = label === accordionOpen
  }
}

export function getInitialOpenGroups(pathname: string): Record<string, boolean> {
  const open: Record<string, boolean> = {}

  for (const group of ADMIN_NAV) {
    if (group.flat) {
      open[group.label] = true
      continue
    }
    open[group.label] = false
  }

  syncAccordionOpenState(open, pathname, false)

  return open
}
