/** Statuses the dashboard breaks the period down into, in display order. */
export const DASHBOARD_STATUSES = [
 "pending",
 "processing",
 "shipped",
 "delivered",
 "cancelled",
 "refunded",
] as const

export type DashboardStatus = (typeof DASHBOARD_STATUSES)[number]

export type DashboardDay = {
 /** `YYYY-MM-DD`. */
 date: string
 revenueMinor: number
 orders: number
 newCustomers: number
 /** Captured revenue on the same day of the previous period. */
 previousRevenueMinor: number
}

export type DashboardTopProduct = {
 productId: string
 title: string
 /** First photo of the product, when it has one. */
 thumbnailUrl: string | null
 unitsSold: number
 revenueMinor: number
}
