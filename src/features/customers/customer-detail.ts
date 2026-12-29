import type { AdminCustomerDetail } from "@/features/customers/detail-types"
import { requirePermission } from "@/server/auth/permissions"
import { customersStore } from "@/server/db/customers-store"

/** One customer and that customer's orders. Does not load the other tables. */
export async function loadAdminCustomerDetail(id: string): Promise<AdminCustomerDetail | null> {
 await requirePermission("customers")
 const found = await customersStore.findAggregate(id)
  if (!found) return null
  const aggregate = found.row

  return {
    customer: {
      id: aggregate.id,
      email: aggregate.email,
      firstName: aggregate.firstName,
      lastName: aggregate.lastName,
      phone: aggregate.phone,
 hasPassword: aggregate.hasPassword,
 hasPendingPasswordReset: false,
 passwordResetExpiresAt: null,
 marketingOptIn: aggregate.marketingOptIn,
      createdAt: aggregate.createdAt,
      updatedAt: aggregate.updatedAt,
      isCheckoutLead: aggregate.isCheckoutLead,
    },
    addresses: [],
    orders: found.orders.map((row) => ({
      id: row.id,
      displayId: row.display_id,
      status: row.status,
      paymentStatus: row.payment_status,
      totalAmount: row.total_amount_minor,
      currencyCode: row.currency_code,
      trackingNumber: row.tracking_number,
      cargoCompany: row.cargo_company,
      createdAt: new Date(row.created_at).toISOString(),
      updatedAt: new Date(row.updated_at).toISOString(),
    })),
 stats: {
 ordersCount: aggregate.ordersCount,
 totalSpent: aggregate.totalSpent,
 currencyCode: aggregate.currencyCode,
 },
  }
}
