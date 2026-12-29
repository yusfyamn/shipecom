import type { AdminPaymentsFilters } from "@/features/payments/filters"

export type PaymentAttemptListItem = {
  id: string
  displayId: number
  customerName: string
  customerEmail: string
 paymentStatus: string
 /** Null when the attempt has no order behind it. */
 orderStatus: string | null
 totalAmount: number
 currencyCode: string
 createdAt: string
}

export type AdminPaymentsPageData = {
  payments: PaymentAttemptListItem[]
  total: number
}

export type AdminPaymentsListProps = {
  initialFilters: AdminPaymentsFilters
  initialData: AdminPaymentsPageData
}
