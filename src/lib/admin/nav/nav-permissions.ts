import { adminRoutes } from "@/config/admin-routes"
import type { Permission } from "@/server/auth/permission-catalog"

/**
 * The permission a page needs. Settings pages split apart: the store is
 * `settings`, people and roles are `staff`, and a person's own profile needs
 * nothing beyond being signed in.
 */
const PAGE_PERMISSIONS: { prefix: string; permission: Permission }[] = [
 { prefix: adminRoutes.dashboard, permission: "dashboard" },
 { prefix: adminRoutes.orders, permission: "orders" },
 { prefix: adminRoutes.products, permission: "products" },
 { prefix: adminRoutes.customers, permission: "customers" },
 { prefix: adminRoutes.categories, permission: "categories" },
 { prefix: adminRoutes.collections, permission: "collections" },
 { prefix: adminRoutes.abandonedCarts, permission: "operations" },
 { prefix: adminRoutes.paymentLogs, permission: "operations" },
 { prefix: adminRoutes.campaigns, permission: "marketing" },
 { prefix: adminRoutes.reviews, permission: "marketing" },
 { prefix: adminRoutes.store, permission: "settings" },
 { prefix: adminRoutes.roles, permission: "staff" },
]

/** Null when the page is open to anyone signed in. */
export function permissionForHref(href: string): Permission | null {
 const path = href.split("?")[0] ?? href
 const match = PAGE_PERMISSIONS.find((entry) => path === entry.prefix || path.startsWith(`${entry.prefix}/`))
 return match?.permission ?? null
}

export function canOpen(permissions: readonly string[], href: string): boolean {
 const permission = permissionForHref(href)
 return permission === null || permissions.includes(permission)
}
