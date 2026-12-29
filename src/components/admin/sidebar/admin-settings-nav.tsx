"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useSidebar } from "@/components/ui/sidebar"
import { AdminNavIconSlot, AdminNavLink } from "@/components/admin/shared/admin-nav-item"
import { ADMIN_NAV_SETTINGS } from "@/config/admin-nav"
import { adminRoutes } from "@/config/admin-routes"
import { ChevronLeft } from "@/lib/admin/icons"
import { isAdminNavLinkActive } from "@/lib/admin/nav/nav-link-active"
import {
  getDefaultAdminSettingsHref,
  resolveAdminSettingsItems,
} from "@/lib/admin/nav/settings-nav"
import { Separator } from "@/components/ui/separator"
import { cn } from "@/lib/utils"
import { sidebarCopy as copy } from "@/components/admin/sidebar/copy"

export function AdminSettingsEntry({ permissions }: { permissions: readonly string[] }) {
 const href = getDefaultAdminSettingsHref(permissions)
 const { state } = useSidebar()
 if (!href) return null
 const collapsed = state === "collapsed"

 return (
 <div className="relative z-[2] shrink-0 bg-(--admin-sidebar-bg,var(--bg-subtle)) px-0 pt-1.5 pb-1">
 <div className="admin-nav-row-wrap px-[0.625rem] py-[0.1875rem]">
 <Link href={href} className={cn("admin-nav-link box-border flex h-[1.875rem] w-full items-center gap-2.5 rounded-lg px-2 py-0.5 text-sm leading-normal font-[450] text-(--nx-600) no-underline outline-none", collapsed && "admin-nav-link--collapsed justify-center p-0.5")}>
 <AdminNavIconSlot icon={ADMIN_NAV_SETTINGS.icon} />
 <span className={cn("min-w-0 truncate", collapsed && "sr-only")}>{ADMIN_NAV_SETTINGS.label}</span>
 </Link>
 </div>
 </div>
 )
}

export function AdminSettingsSidebar({ permissions }: { permissions: readonly string[] }) {
 const pathname = usePathname()
 const { state } = useSidebar()
 const collapsed = state === "collapsed"
 const storeItems = resolveAdminSettingsItems(permissions)

  return (
    <nav
      className="flex flex-col py-0 pb-1"
      aria-label={ADMIN_NAV_SETTINGS.label}
    >
      <div className="admin-nav-row-wrap px-[0.625rem]">
        <Link
          href={adminRoutes.dashboard}
 className={cn("admin-nav-link box-border flex h-[1.875rem] w-full items-center gap-2.5 rounded-lg px-2 text-sm leading-normal font-[450] text-(--nx-600) no-underline outline-none", collapsed && "admin-nav-link--collapsed justify-center p-0.5")}
 >
 <span className="admin-nav-link__icon flex size-[1.0625rem] shrink-0 items-center justify-center" aria-hidden>
 <ChevronLeft className="size-[1.0625rem] shrink-0" strokeWidth={1.75} />
 </span>
 <span className={cn("min-w-0 truncate", collapsed && "sr-only")}>{copy.back}</span>
        </Link>
      </div>
      <div className={cn("mx-[0.625rem] mt-2.5 mb-2.5 shrink-0", collapsed && "mx-2")} aria-hidden>
        <Separator className="admin-nav-zone-divider__line" />
      </div>

      <div className="flex flex-col gap-[0.3125rem]">
        {storeItems.map((item) => (
          <AdminNavLink
            key={item.href}
            href={item.href}
            label={item.title}
            icon={item.icon}
 active={isAdminNavLinkActive(pathname, item.href, item.exactMatch)}
 collapsed={collapsed}
 badgeLabel={item.badgeLabel}
          />
 ))}
 </div>
    </nav>
  )
}
