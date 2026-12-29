import type { PaymentAttemptListItem } from "@/features/payments/types"
import type { PaymentAttemptRow } from "@/server/db/payments-store"

export function paymentAttemptToListItem(row: PaymentAttemptRow): PaymentAttemptListItem {
  return {
    id: row.orderId ?? row.id,
    displayId: row.displayId,
    customerName: row.customerName,
    customerEmail: row.customerEmail,
 paymentStatus: row.paymentStatus,
 orderStatus: row.orderStatus,
 totalAmount: row.totalAmount,
 currencyCode: row.currencyCode,
 createdAt: row.createdAt,
  }
}
