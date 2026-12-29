"use client"

import type { ReactNode } from "react"
import { useEffect } from "react"
import { Toaster } from "sonner"
import { AppSidebar } from "@/components/admin/sidebar/app-sidebar"
import { AdminCrumbProvider } from "@/components/admin/shared/admin-crumb"
import { SiteHeader } from "@/components/admin/shared/site-header"
import { AdminPage } from "@/components/admin/shared/admin-surface"
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar"
import { TooltipProvider } from "@/components/ui/tooltip"
import { adminLayoutMode } from "@/lib/admin/nav/layout-mode"
import { DEFAULT_STORE_MARKET } from "@/config/store"
import type { AdminShellUser } from "@/lib/admin/nav/shell-user"
import type { PanelNotice } from "@/features/notifications/load"
export function AdminShell({
 user,
 storeName,
 currency,
 locale,
 notices,
 storefrontUrl,
 children,
}: {
 user: AdminShellUser
 storeName: string
 currency?: string
 locale?: string
 notices?: PanelNotice[]
 storefrontUrl: string
 children: ReactNode
}) {
 useEffect(() => {
 // The theme attribute is written by the root layout from the cookie, so
 // this only carries the store's currency and locale onto <html>.
 const root = document.documentElement
 root.dataset.adminCurrency = (currency ?? DEFAULT_STORE_MARKET.currency).toUpperCase()
 root.dataset.adminLocale = locale ?? DEFAULT_STORE_MARKET.locale
 }, [currency, locale])

  return (
    <div
 className="admin-root min-h-svh antialiased"
      data-layout={adminLayoutMode}
    >
      <TooltipProvider delay={280}>
        <SidebarProvider
          defaultOpen
 className="min-h-svh w-full overflow-visible"
          style={
            {
              "--sidebar-width": "244px",
              "--sidebar-width-icon": "3rem",
              "--header-height": "3.25rem",
            } as React.CSSProperties
          }
        >
          <AdminCrumbProvider>
          <AppSidebar user={user} storeName={storeName} />
          <SidebarInset className="min-h-0 min-w-0 md:!rounded-none md:!shadow-none">
 <div className="admin-inset-panel flex min-w-0 flex-1 flex-col rounded-2xl border border-(--border-base) bg-(--palette-neutral-0)">
 <div className="admin-inset-page-flow flex min-h-full min-w-0 flex-col">
                <SiteHeader notices={notices ?? []} storefrontUrl={storefrontUrl} />
                <AdminPage className="overflow-visible">{children}</AdminPage>
              </div>
            </div>
          </SidebarInset>
          </AdminCrumbProvider>
        </SidebarProvider>
      </TooltipProvider>
      <Toaster position="top-center" />
    </div>
  )
}
