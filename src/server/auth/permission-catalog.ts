/**
 * What a role can be granted. Each key gates one area of the panel: both the
 * pages and the mutations behind them. `owner` is not a key — it is the role
 * that holds every key and cannot be edited.
 *
 * Kept out of `permissions.ts` because the session reader needs the catalog,
 * and `permissions.ts` reads the session. Importing each other leaves the
 * catalog undefined.
 */
export const PERMISSIONS = [
 "dashboard",
 "orders",
 "products",
 "customers",
 "categories",
 "collections",
 "operations",
 "marketing",
 "settings",
 "staff",
] as const

export type Permission = (typeof PERMISSIONS)[number]

export const PERMISSION_LABELS: Record<Permission, string> = {
 dashboard: "Dashboard",
 orders: "Orders",
 products: "Products",
 customers: "Customers",
 categories: "Categories",
 collections: "Collections",
 operations: "Operations",
 marketing: "Marketing",
 settings: "Store settings",
 staff: "Staff and roles",
}

/**
 * The groups the role editor shows permissions under. A group header selects
 * every permission in it at once.
 */
export const PERMISSION_GROUPS: { label: string; permissions: Permission[] }[] = [
 { label: "General", permissions: ["dashboard"] },
 { label: "Sales", permissions: ["orders", "customers"] },
 { label: "Catalog", permissions: ["products", "categories", "collections"] },
 { label: "Store", permissions: ["operations", "marketing", "settings"] },
 { label: "System", permissions: ["staff"] },
]

/** The two roles a fresh database starts with, before anyone edits them. */
export const BUILTIN_ROLES: { id: string; name: string; permissions: Permission[] }[] = [
 { id: "owner", name: "Owner", permissions: [...PERMISSIONS] },
 {
 id: "staff",
 name: "Staff",
 permissions: ["dashboard", "orders", "products", "customers", "categories", "collections", "operations", "marketing"],
 },
]

export function isPermission(value: string): value is Permission {
 return (PERMISSIONS as readonly string[]).includes(value)
}

/** The owner role holds everything, whatever its row says. */
export function permissionsFor(roleId: string, granted: readonly string[]): Permission[] {
 if (roleId === "owner") return [...PERMISSIONS]
 return granted.filter(isPermission)
}
