import type { AdminNavIcon } from "@/components/admin/shared/admin-nav-item"
import { adminRoutes } from "@/config/admin-routes"
import { getNavIcon } from "@/lib/admin/icons/nav-icons"

export type AdminNavItem = {
 title: string
 href: string
 icon: AdminNavIcon
 badgeCount?: number
  badgeLabel?: string
  exactMatch?: boolean
 keywords?: string[]
 navHint?: string
}

export type AdminNavGroup = {
 label: string
 icon: AdminNavIcon
 items: AdminNavItem[]
 flat?: boolean
 accent?: "brand" | "orange"
}

export const ADMIN_NAV: AdminNavGroup[] = [
  {
    label: "Dashboard",
    icon: getNavIcon("dashboard"),
    flat: true,
    items: [
      {
        title: "Dashboard",
        href: adminRoutes.dashboard,
 icon: getNavIcon("dashboard"),
 keywords: ["dashboard", "overview", "summary", "home", "daily"],
      },
    ],
  },
  {
    label: "Orders",
    icon: getNavIcon("orders"),
    flat: true,
    items: [
      {
        title: "Orders",
        href: adminRoutes.orders,
 icon: getNavIcon("orders"),
 keywords: ["order", "orders", "sales", "archive", "archived"],
        navHint: "Active orders; use the archived tab in the list",
      },
    ],
  },
  {
    label: "Products",
    icon: getNavIcon("products"),
    flat: true,
    items: [
      {
        title: "Products",
        href: adminRoutes.products,
 icon: getNavIcon("products"),
 keywords: ["product", "inventory", "stock", "catalog"],
      },
    ],
  },
  {
    label: "Customers",
    icon: getNavIcon("members"),
    flat: true,
    items: [
      {
        title: "Customers",
        href: adminRoutes.customers,
 icon: getNavIcon("members"),
 keywords: ["customer", "member", "crm", "buyers"],
        navHint: "Registered customers and order history",
      },
    ],
 },
 {
 label: "Categories",
 icon: getNavIcon("categories"),
 flat: true,
 items: [
 {
 title: "Categories",
 href: adminRoutes.categories,
 icon: getNavIcon("categories"),
 keywords: ["category", "tree", "catalog"],
 },
 ],
 },
 {
 label: "Collections",
 icon: getNavIcon("collections"),
 flat: true,
 items: [
 {
 title: "Collections",
 href: adminRoutes.collections,
 icon: getNavIcon("collections"),
 keywords: ["collection", "curated"],
 },
 ],
 },
  {
    label: "Operations",
    icon: getNavIcon("groupSales"),
    items: [
      {
        title: "Abandoned carts",
        href: adminRoutes.abandonedCarts,
 icon: getNavIcon("abandonedCarts"),
 keywords: ["cart", "abandoned", "recovery"],
        navHint: "Abandoned checkout sessions",
      },
 {
 title: "Payments",
        href: adminRoutes.paymentLogs,
 icon: getNavIcon("paymentLogs"),
 keywords: ["payment", "log", "error", "3ds"],
      },
    ],
  },
 {
 label: "Marketing",
 accent: "orange",
 icon: getNavIcon("groupMarketing"),
 items: [
 {
 title: "Campaigns",
 href: adminRoutes.campaigns,
 icon: getNavIcon("campaigns"),
 navHint: "Discount codes, coupons, and automated promos",
 keywords: ["promotion", "discount", "coupon", "campaign"],
 },
 {
 title: "Reviews",
 href: adminRoutes.reviews,
 icon: getNavIcon("reviews"),
 keywords: ["review", "rating", "feedback"],
 navHint: "Product reviews and ratings",
 },
 ],
 },
]

export type FlatAdminNavItem = AdminNavItem & { groupLabel: string }

/** All searchable pages for the header page search (one admin — no role filtering). */
export function flattenAdminNav(): FlatAdminNavItem[] {
  const out: FlatAdminNavItem[] = []
  for (const group of [...ADMIN_NAV, ADMIN_NAV_SETTINGS]) {
    for (const item of group.items) {
      out.push({ ...item, groupLabel: group.flat ? item.href : group.label })
    }
  }
  return out
}

export function matchAdminNavItem(item: FlatAdminNavItem, query: string): boolean {
  const q = query.trim().toLowerCase()
  if (!q) return true
  const haystack = [item.title, item.groupLabel, ...(item.keywords ?? []), item.href]
    .join(" ")
    .toLowerCase()
  return haystack.includes(q)
}

export const ADMIN_NAV_SETTINGS: AdminNavGroup = {
  label: "Settings",
  icon: getNavIcon("groupSystem"),
 items: [
 {
 title: "Store",
 href: adminRoutes.store,
 icon: getNavIcon("storeSettings"),
 keywords: ["store", "currency", "language", "domain"],
 },
 {
 title: "Roles",
 href: adminRoutes.roles,
 icon: getNavIcon("roles"),
 keywords: ["role", "roles", "permission", "permissions", "access", "staff", "account", "password"],
 navHint: "Who can sign in, and what each role can open",
 },
 {
 title: "Profile",
 href: adminRoutes.profile,
 icon: getNavIcon("profile"),
 keywords: ["profile", "account", "password", "name"],
 },
 ],
}
