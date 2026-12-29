/** Sidebar menu icons — only the modules the nav actually renders. */
export const NAV_ICON_IDS = [
 "groupSales",
 "groupMarketing",
 "groupSystem",
 "dashboard",
 "orders",
 "abandonedCarts",
 "paymentLogs",
 "members",
 "reviews",
 "products",
 "categories",
 "collections",
 "campaigns",
 "storeSettings",
 "roles",
 "profile",
] as const

export type NavIconId = (typeof NAV_ICON_IDS)[number]
