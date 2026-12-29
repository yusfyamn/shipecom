import { redirect } from "next/navigation"
import { adminRoutes } from "@/config/admin-routes"
import type { Permission } from "./permission-catalog"
import type { AdminSession } from "./session"

export { BUILTIN_ROLES, isPermission } from "./permission-catalog"
export type { Permission } from "./permission-catalog"

/**
 * Every panel mutation and sensitive read starts here. It checks that a
 * session exists and returns who it is, including the permissions their role
 * grants.
 */
export async function requireAdmin(): Promise<AdminSession> {
 const { readAdminSession } = await import("./session")
 const session = await readAdminSession()
 // A stale cookie (the person was removed) would otherwise throw inside the
 // page and show an error. The login page clears it.
 if (!session) redirect(adminRoutes.login)
 return session
}

/**
 * A page or action calls this before it renders. A person whose role does not
 * grant the permission is turned back to the orders list instead of seeing an
 * error screen.
 */
export async function requirePermission(permission: Permission): Promise<AdminSession> {
 const session = await requireAdmin()
 if (!session.permissions.includes(permission)) redirect(adminRoutes.orders)
 return session
}

/** Store settings, staff, and roles. A role without `staff` cannot manage people. */
export async function requireOwner(): Promise<AdminSession> {
 return requirePermission("staff")
}
