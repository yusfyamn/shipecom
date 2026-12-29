import { requirePermission, type Permission } from "@/server/auth/permissions"
import { catalogStore, type CatalogQuery } from "@/server/db/catalog/catalog-store"
import { CATALOG_PAGE_SIZE } from "./page-size"
import type { CatalogFilters } from "./filters"

function toQuery(filters: CatalogFilters): CatalogQuery {
 return {
 q: filters.q,
 status: filters.status,
 scope: filters.scope,
 categories: filters.categories,
 page: filters.page,
 pageSize: CATALOG_PAGE_SIZE,
 }
}

async function load<T>(permission: Permission, run: (query: CatalogQuery) => Promise<T>, filters: CatalogFilters) {
 await requirePermission(permission)
 return run(toQuery(filters))
}

export type ProductListSummary = { total: number; published: number; draft: number; archived: number }

const EMPTY_PRODUCT_SUMMARY: ProductListSummary = { total: 0, published: 0, draft: 0, archived: 0 }

export type ProductCategoryOption = { id: string; name: string; parentId: string | null }

export async function loadProducts(filters: CatalogFilters) {
 await requirePermission("products")
 const [page, categoryOptions] = await Promise.all([
 catalogStore.products(toQuery(filters)),
 catalogStore.categoryOptions(),
 ])
 return { ...page, summary: page.summary ?? EMPTY_PRODUCT_SUMMARY, categoryOptions }
}

export const loadCollections = (filters: CatalogFilters) =>
 load("collections", catalogStore.collections, filters)

export type CartListSummary = { total: number; recoverable: number; awaiting: number; valueMinor: number }

const EMPTY_CART_SUMMARY: CartListSummary = { total: 0, recoverable: 0, awaiting: 0, valueMinor: 0 }

export async function loadAbandonedCarts(filters: CatalogFilters) {
 const page = await load("operations", catalogStore.abandonedCarts, filters)
 return { ...page, summary: page.summary ?? EMPTY_CART_SUMMARY }
}

export const loadReviews = (filters: CatalogFilters) =>
 load("marketing", catalogStore.reviews, filters)

export type CampaignListStats = { total: number; active: number; scheduled: number; expired: number }

const EMPTY_CAMPAIGN_STATS: CampaignListStats = { total: 0, active: 0, scheduled: 0, expired: 0 }

export async function loadCampaigns(filters: CatalogFilters) {
 await requirePermission("marketing")
 const [page, stats] = await Promise.all([
 catalogStore.campaigns(toQuery(filters)),
 catalogStore.campaignStats(),
 ])
 return { ...page, summary: stats ?? EMPTY_CAMPAIGN_STATS }
}
