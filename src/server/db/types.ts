import type { OrderMetadata } from "./schema/metadata"

/** The order shape the panel reads. Money is integer minor units. */

export type OrderItemRow = {
 quantity: number
 name?: string
 price?: number
 sku?: string
 productId?: string | null
 variantId?: string | null
 imageUrl?: string
}

export type OrderRecord = {
  id: string
  displayId: number
  customerId?: string | null
  customerName: string
  customerEmail: string
  status: string
  paymentStatus: string
  currencyCode: string
  totalAmount: number
  itemCount: number
  shippingLabel: string
  createdAt: string
  updatedAt?: string
  archivedAt?: string | null
  customerType?: "individual" | "corporate" | null
  items?: OrderItemRow[]
 metadata?: OrderMetadata | null
 /** Demo seed only: the customer facts rebuilt into the customers table. */
 customer?: { hasPassword?: boolean; phone?: string; marketingOptIn?: boolean } | null
 trackingNumber?: string | null
  cargoCompany?: string | null
  hasPendingCancellationRequest?: boolean
}
