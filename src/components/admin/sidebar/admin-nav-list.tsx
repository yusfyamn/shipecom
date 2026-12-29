"use client"

import { AdminNavCategory } from "@/components/admin/sidebar/admin-nav-category"
import { AdminNavLink } from "@/components/admin/shared/admin-nav-item"
import { ADMIN_NAV, type AdminNavGroup } from "@/config/admin-nav"
import { canOpen } from "@/lib/admin/nav/nav-permissions"
import {
  accordionScopeForGroup,
  isSingleRowNavGroup,
  orderNavGroups,
} from "@/lib/admin/nav/admin-nav-accordion"
import { isAdminNavLinkActive } from "@/lib/admin/nav/nav-link-active"
import { resolveAdminNavItems } from "@/lib/admin/nav/resolve-admin-nav-items"
import { Separator } from "@/components/ui/separator"

type AdminNavListProps = {
 pathname: string
 collapsed: boolean
 /** What the signed-in role can open. Items outside it are not rendered. */
 permissions: readonly string[]
 openGroups: Record<string, boolean>
 setOpenGroups: React.Dispatch<React.SetStateAction<Record<string, boolean>>>
}

export function AdminNavList({
 pathname,
 collapsed,
 permissions,
 openGroups,
 setOpenGroups,
}: AdminNavListProps) {
 const renderGroup = (group: AdminNavGroup) => {
 const open = openGroups[group.label] ?? false
 const resolvedItems = resolveAdminNavItems(group.items).filter((item) => canOpen(permissions, item.href))
    if (resolvedItems.length === 0) return null

    if (group.flat) {
      return resolvedItems.map((item) => (
        <AdminNavLink
          key={item.href}
          href={item.href}
          label={item.title}
          icon={item.icon}
 active={isAdminNavLinkActive(pathname, item.href, item.exactMatch)}
 collapsed={collapsed}
 badgeCount={item.badgeCount}
          badgeLabel={item.badgeLabel}
          linkHint={item.navHint}
        />
      ))
    }

    if (resolvedItems.length === 1) {
      const item = resolvedItems[0]!
      return (
        <AdminNavLink
          key={group.label}
          href={item.href}
          label={item.title}
          icon={item.icon}
 active={isAdminNavLinkActive(pathname, item.href, item.exactMatch)}
 collapsed={collapsed}
 badgeCount={item.badgeCount}
          badgeLabel={item.badgeLabel}
          linkHint={item.navHint}
        />
      )
    }

    const accordionScope = accordionScopeForGroup(group.label)

    return (
      <AdminNavCategory
        key={group.label}
        label={group.label}
        icon={group.icon}
        accent={group.accent}
        items={resolvedItems}
        pathname={pathname}
        open={open}
        onOpenChange={(next) => {
          if (accordionScope) {
            setOpenGroups((prev) => {
              const updated = { ...prev }
              if (next) {
                for (const label of accordionScope) {
                  updated[label] = label === group.label
                }
              } else {
                updated[group.label] = false
              }
              return updated
            })
            return
          }
          setOpenGroups((prev) => ({ ...prev, [group.label]: next }))
        }}
        collapsed={collapsed}
      />
    )
  }

  const flattenRendered = (groups: AdminNavGroup[]) =>
    groups.flatMap((group) => {
      const node = renderGroup(group)
      if (node == null) return []
      return Array.isArray(node) ? node : [node]
    })

  const ordered = orderNavGroups(ADMIN_NAV)
  const singleGroups = ordered.filter(isSingleRowNavGroup)
  const accordionGroups = ordered.filter((g) => !isSingleRowNavGroup(g))
  const primaryLinks = flattenRendered(singleGroups)
  const moduleGroups = flattenRendered(accordionGroups)
  const showZoneDivider = primaryLinks.length > 0 && moduleGroups.length > 0

  return (
    <div className="flex flex-col pb-1">
 <nav className="flex flex-col py-0">
 {primaryLinks.length > 0 ? (
 <div className="flex flex-col gap-[0.3125rem]">
 {primaryLinks}
 </div>
 ) : null}
 {showZoneDivider ? (
 <div className="mx-[0.625rem] mt-3 mb-2 shrink-0" aria-hidden>
 <Separator className="admin-nav-zone-divider__line" />
 </div>
 ) : null}
 {moduleGroups.length > 0 ? (
 <div className="flex flex-col gap-[0.3125rem] pt-0.5">
 {moduleGroups}
 </div>
 ) : null}
      </nav>
    </div>
  )
}
