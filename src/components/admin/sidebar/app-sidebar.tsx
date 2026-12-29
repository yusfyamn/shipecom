"use client"

import { Suspense, useEffect } from "react"
import { usePathname } from "next/navigation"
import { AdminNavGroups } from "@/components/admin/sidebar/admin-nav-groups"
import {
  AdminSettingsEntry,
  AdminSettingsSidebar,
} from "@/components/admin/sidebar/admin-settings-nav"
import { AdminSiteSwitcher } from "@/components/admin/sidebar/admin-site-switcher"
import { NavUser } from "@/components/admin/sidebar/nav-user"
import { GlobalSearch } from "@/components/admin/shared/global-search"
import {
 Sidebar,
 SidebarContent,
 SidebarFooter,
 SidebarHeader,
 SidebarTrigger,
 useSidebar,
} from "@/components/ui/sidebar"
import { Menu } from "@/lib/admin/icons"
import type { AdminShellUser } from "@/lib/admin/nav/shell-user"
import { isAdminSettingsPath } from "@/lib/admin/nav/settings-nav"

export function AppSidebar({
  user,
  storeName,
  ...props
}: React.ComponentProps<typeof Sidebar> & { user: AdminShellUser; storeName: string }) {
  const pathname = usePathname()
  const { isMobile, setOpenMobile } = useSidebar()
 const settingsMode = isAdminSettingsPath(pathname)

 useEffect(() => {
 if (isMobile) setOpenMobile(false)
 }, [pathname, isMobile, setOpenMobile])

 return (
 <Sidebar
 collapsible="icon"
 variant="inset"
 {...props}
    >
      <SidebarHeader className="gap-0 p-0">
 <div className="flex min-h-(--header-height) min-w-0 items-center">
 {/* Collapsed rail keeps only the toggle, sitting where the logo was. */}
 <AdminSiteSwitcher storeName={storeName} className="min-w-0 flex-1 transition-opacity duration-200 group-data-[collapsible=icon]:pointer-events-none group-data-[collapsible=icon]:hidden" />
 <SidebarTrigger className="ml-auto mr-0 shrink-0 rounded-md border border-(--border-base) bg-(--bg-base) shadow-xs text-[color-mix(in_srgb,var(--nx-600)_88%,var(--palette-neutral-0))] hover:text-(--admin-sidebar-fg-base) group-data-[collapsible=icon]:m-0">
 {isMobile ? <Menu /> : undefined}
 </SidebarTrigger>
 </div>
      </SidebarHeader>
      <SidebarContent className="flex flex-col gap-0 overflow-hidden">
        <div className="sidebar-scroll flex min-h-0 flex-1 flex-col gap-[0.3125rem] overflow-y-auto pt-2 [scrollbar-gutter:auto]">
          {settingsMode ? null : (
            <div className="px-[0.625rem]">
              <GlobalSearch permissions={user.permissions} />
            </div>
          )}
          {settingsMode ? (
            <Suspense fallback={null}>
 <AdminSettingsSidebar permissions={user.permissions} />
 </Suspense>
 ) : (
 <AdminNavGroups permissions={user.permissions} />
 )}
 </div>
 {!settingsMode ? <AdminSettingsEntry permissions={user.permissions} /> : null}
      </SidebarContent>
      <SidebarFooter className="!gap-0 !p-0">
        <NavUser user={user} />
      </SidebarFooter>
    </Sidebar>
  )
}
