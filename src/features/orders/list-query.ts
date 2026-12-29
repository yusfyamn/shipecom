import type { AdminOrderListItem } from "@/features/orders/types"
import type { OrderRecord } from "@/server/db/types"

export function orderRecordToListItem(row: OrderRecord): AdminOrderListItem {
  const items =
    row.items ??
    Array.from({ length: Math.max(0, row.itemCount) }, () => ({
      quantity: 1,
    }))
  return {
    id: row.id,
    displayId: row.displayId,
    customerId: null,
    customerEmail: row.customerEmail,
    customerName: row.customerName,
    customerType: row.customerType ?? null,
    status: row.status,
    paymentStatus: row.paymentStatus,
    currencyCode: row.currencyCode,
    totalAmount: row.totalAmount,
    items,
    shippingAddress: row.customerType ? { customerType: row.customerType } : undefined,
    billingAddress: null,
    trackingNumber: row.trackingNumber ?? null,
    cargoCompany: row.cargoCompany ?? null,
    metadata: row.metadata ?? null,
    hasPendingCancellationRequest: row.hasPendingCancellationRequest ?? false,
    createdAt: new Date(row.createdAt).toISOString(),
    updatedAt: new Date(row.updatedAt ?? row.createdAt).toISOString(),
  }
}
