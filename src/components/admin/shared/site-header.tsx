"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { useAdminCrumbLabel } from "@/components/admin/shared/admin-crumb"
import { ArrowUpRight, ChevronRight, Menu } from "@/lib/admin/icons"
import { NotificationsMenu } from "@/components/admin/shared/notifications-menu"
import type { PanelNotice } from "@/features/notifications/load"
import { Button } from "@/components/ui/button"
import { SidebarTrigger } from "@/components/ui/sidebar"
import { useIsMobile } from "@/hooks/use-mobile"
import { ADMIN_NAV, ADMIN_NAV_SETTINGS } from "@/config/admin-nav"
import { AdminIcon } from "./admin-icon"
import { isAdminNavLinkActive } from "@/lib/admin/nav/nav-link-active"
import { adminSurface } from "@/lib/admin/ui/surface-classes"
import { sharedCopy as copy } from "@/components/admin/shared/copy"

const sections = [...ADMIN_NAV, ADMIN_NAV_SETTINGS]
  .flatMap(group => group.items.map(item => ({ item, group: group.flat ? null : group })))
  .sort((a, b) => b.item.href.length - a.item.href.length)

export function SiteHeader({ notices, storefrontUrl }: { notices: PanelNotice[]; storefrontUrl: string }) {
  const pathname = usePathname()
  const isMobile = useIsMobile()
  const here = useAdminCrumbLabel()
  const section = sections.find(({ item }) =>
    isAdminNavLinkActive(pathname, item.href, item.exactMatch),
  )
  const item = section?.item
  const group = section?.group
  const nested = item && pathname !== item.href && here

  return (
    <header className="admin-site-header admin-shell-header admin-inset-header-box admin-inset-page-cap-top z-0 flex shrink-0 items-stretch">
      <div
        className={`${adminSurface.pageShellX} admin-site-header__inner box-border flex h-full min-h-(--header-height) flex-1 items-center justify-between gap-2 py-1.25 md:py-1.75`}
      >
 <nav className="flex min-w-0 items-center gap-2" aria-label={copy.breadcrumb}>
          {isMobile ? (
            <SidebarTrigger className="-ml-1 shrink-0">
              <Menu />
            </SidebarTrigger>
          ) : null}
          {group && !nested && (
            <span className="hidden items-center gap-2 text-body-medium text-muted-foreground sm:flex">
              <AdminIcon icon={group.icon} />
              {group.label}
              <ChevronRight className="size-3.5" aria-hidden />
            </span>
          )}
          {item && <AdminIcon icon={item.icon} className="text-muted-foreground" />}
          {nested ? (
            <>
              <Link href={item.href} className="shrink-0 text-body-medium text-muted-foreground hover:text-foreground">
                {item.title}
              </Link>
              <ChevronRight className="size-3.5 shrink-0 text-muted-foreground" aria-hidden />
            </>
          ) : null}
          <span aria-current="page" className="truncate text-sm font-medium tracking-tight text-foreground">
            {nested || item?.title || copy.admin}
          </span>
        </nav>

        <div className="ml-auto flex items-center justify-end gap-1.5 sm:gap-2">
          <NotificationsMenu notices={notices} />
          <a href={storefrontUrl} className="hidden sm:inline-flex" target="_blank" rel="noopener noreferrer">
            <Button variant="ghost" size="xs" className="admin-header-store-btn admin-chrome-caption tracking-tight">
 {copy.store}
 <ArrowUpRight className="size-3.5 text-muted-foreground" aria-hidden />
            </Button>
          </a>
        </div>
      </div>
    </header>
  )
}
