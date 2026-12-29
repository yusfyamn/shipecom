"use client"

import { ADMIN_ICON_STROKE_CHEVRON, ChevronDown } from "@/lib/admin/icons"
import {
  AdminNavLink,

  AdminNavCountBadge,
  type AdminNavIcon,
} from "@/components/admin/shared/admin-nav-item"
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@/components/ui/collapsible"
import { AdminIcon } from "@/components/admin/shared/admin-icon"
import { cn } from "@/lib/utils"
import type { AdminNavItem } from "@/config/admin-nav"
import { sidebarCopy as copy } from "@/components/admin/sidebar/copy"
import { isAdminNavLinkActive } from "@/lib/admin/nav/nav-link-active"

type AdminNavCategoryProps = {
  accent?: "brand" | "orange"
  label: string
  icon: AdminNavIcon
  items: AdminNavItem[]
  pathname: string
  open: boolean
  onOpenChange: (open: boolean) => void
 collapsed: boolean
}

export function AdminNavCategory({
  label,
  icon: GroupIcon,
  accent,
  items,
  pathname,
  open,
 onOpenChange,
 collapsed,
}: AdminNavCategoryProps) {
  const active = items.some((item) =>
    isAdminNavLinkActive(pathname, item.href, item.exactMatch),
  )
  const totalBadgeCount = items.reduce((sum, item) => sum + (item.badgeCount ?? 0), 0)

  if (collapsed) {
    return (
      <section className="flex flex-col gap-px" aria-label={label}>
        {items.map((item) => (
          <AdminNavLink
            key={item.href}
            href={item.href}
            label={item.title}
            icon={item.icon}
            active={isAdminNavLinkActive(pathname, item.href, item.exactMatch)}
            collapsed
            badgeCount={item.badgeCount}
            badgeLabel={item.badgeLabel}
            linkHint={item.navHint}
          />
        ))}
      </section>
    )
  }

  return (
    <Collapsible
      open={open}
      onOpenChange={onOpenChange}
      className="group/collapsible"
    >
 <div className="admin-nav-row-wrap px-[0.625rem]">
 <CollapsibleTrigger
 className={cn(
 "admin-nav-link box-border flex h-8 w-full items-center gap-2.5 rounded-lg px-2 text-sm leading-normal font-medium tracking-tight text-(--nx-700) outline-none transition-colors duration-150",
 active && !open && "admin-nav-link--active",
 )}
 >
          <span className={cn(
            "-mx-0.5 flex size-[21px] shrink-0 items-center justify-center rounded-[6px] text-white",
            "bg-linear-to-b from-white/20 to-black/5 shadow-[inset_0_1px_0_rgb(255_255_255/0.24),inset_0_-1px_0_rgb(0_0_0/0.09)] ring-1 ring-inset ring-black/5",
            accent === "orange" ? "bg-orange-500" : "bg-(--palette-brand-500)",
          )}>
            <AdminIcon icon={GroupIcon} size="xs" strokeWidth={2} />
          </span>
          <span className="flex min-w-0 flex-1 items-center gap-1.5 text-left">
            <span className="min-w-0 truncate">{label}</span>
            {totalBadgeCount > 0 && !open && (
              <AdminNavCountBadge count={totalBadgeCount} />
            )}
          </span>
 <span className="admin-nav-category-trigger__icons flex shrink-0 items-center text-(--admin-sidebar-fg-muted)" aria-hidden>
 <ChevronDown
 className={cn(
 "admin-nav-category-chevron size-3 shrink-0 origin-center text-(--admin-sidebar-fg-muted) opacity-85 transition-transform duration-300 ease-[cubic-bezier(0.33,1,0.68,1)]",
                open && "rotate-180",
              )}
              strokeWidth={ADMIN_ICON_STROKE_CHEVRON}
            />
          </span>
        </CollapsibleTrigger>
      </div>
 <CollapsibleContent className="admin-nav-category-panel">
 <nav
 className="admin-nav-category-items relative mt-[0.3125rem] flex flex-col gap-[0.3125rem] pt-0 pb-[0.3125rem]"
 aria-label={copy.submenu}
 >
          {items.map((item) => (
            <AdminNavLink
              key={item.href}
              href={item.href}
              label={item.title}
              icon={item.icon}
 active={isAdminNavLinkActive(pathname, item.href, item.exactMatch)}
 nested
 badgeCount={item.badgeCount}
              badgeLabel={item.badgeLabel}
              linkHint={item.navHint}
            />
          ))}
        </nav>
      </CollapsibleContent>
    </Collapsible>
  )
}
