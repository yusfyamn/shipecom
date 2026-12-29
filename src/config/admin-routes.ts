/** Admin panel URLs — English slugs, no `/admin` prefix (single source of truth). */
export const adminRoutes = {
  login: "/login",
 dashboard: "/dashboard",
 products: "/products",
 productEdit: (id: string) => `/products/${encodeURIComponent(id)}/edit`,
  categories: "/categories",
  categoriesCreate: "/categories/create",
  categoryEdit: (id: string) => `/categories/${encodeURIComponent(id)}/edit`,
 collections: "/collections",
 collectionsCreate: "/collections/create",
 collectionEdit: (id: string) => `/collections/${encodeURIComponent(id)}/edit`,
  customers: "/customers",
 customerDetail: (id: string) => `/customers/${encodeURIComponent(id)}`,
 orders: "/orders",
 orderDetail: (id: string) => `/orders/${encodeURIComponent(id)}`,
 reviews: "/reviews",
  abandonedCarts: "/abandoned-carts",
 paymentLogs: "/payments",
 campaigns: "/campaigns",
 campaignsNew: "/campaigns/new",
 campaignEdit: (id: string) => `/campaigns/${encodeURIComponent(id)}`,
 store: "/settings/store",
 roles: "/settings/roles",
 profile: "/settings/profile",
} as const

export function isAdminPathActive(
  pathname: string,
  href: string,
  options?: { exact?: boolean },
): boolean {
  if (href === adminRoutes.dashboard) return pathname === adminRoutes.dashboard
  if (options?.exact) return pathname === href
  const base = href.split("?")[0] ?? href
  if (pathname === href) return true
  return pathname === base || pathname.startsWith(`${base}/`)
}
