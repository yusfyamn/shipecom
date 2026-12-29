import { ADMIN_NAV_SETTINGS, type AdminNavItem } from "@/config/admin-nav"
import { adminRoutes, isAdminPathActive } from "@/config/admin-routes"
import { canOpen } from "@/lib/admin/nav/nav-permissions"

/** Settings shows a person only the pages their role grants, plus their own profile. */
export function resolveAdminSettingsItems(permissions: readonly string[]): AdminNavItem[] {
 return ADMIN_NAV_SETTINGS.items.filter(
 (item) => item.href === adminRoutes.profile || canOpen(permissions, item.href),
 )
}

export function isAdminSettingsPath(pathname: string): boolean {
 if (pathname === adminRoutes.store || pathname.startsWith(`${adminRoutes.store}/`)) return true
 return ADMIN_NAV_SETTINGS.items.some((item) =>
    isAdminPathActive(pathname, item.href, item.exactMatch ? { exact: true } : undefined),
  )
}

export function getDefaultAdminSettingsHref(permissions: readonly string[]): string | null {
 return resolveAdminSettingsItems(permissions)[0]?.href ?? null
}
