export type AdminOrderListItem = {
  id: string
  displayId: number | null
  customerId: string | null
  customerEmail: string | null
  customerName: string | null
  customerType?: string | null
  status: string
  paymentStatus: string
  currencyCode: string
  totalAmount: number
  items: unknown
  shippingAddress?: unknown
  billingAddress?: unknown | null
  externalOrderId?: string | null
  islemId?: string | null
  trackingNumber?: string | null
  cargoCompany?: string | null
  metadata?: unknown
  hasPendingCancellationRequest?: boolean
  createdAt: string
  updatedAt: string
}

export type AdminOrdersSummary = {
  totalOrders: number
  revenueMinor: number
  deliveredCount: number
  failedPaymentCount: number
 archivedCount: number
}

export type AdminOrdersPageData = {
  orders: AdminOrderListItem[]
  total: number
  summary: AdminOrdersSummary
}
