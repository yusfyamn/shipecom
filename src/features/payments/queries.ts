import { ADMIN_PAYMENTS_PAGE_SIZE, type AdminPaymentsFilters } from "@/features/payments/filters"
import type { AdminPaymentsPageData } from "@/features/payments/types"
import { requirePermission } from "@/server/auth/permissions"
import { expirePendingOrders } from "@/server/db/order-status"
import { paymentsStore } from "@/server/db/payments-store"
import { paymentAttemptToListItem } from "./list-query"

export async function loadAdminPaymentsPageData(
  filters: AdminPaymentsFilters,
): Promise<AdminPaymentsPageData> {
 await requirePermission("operations")
 // The hourly sweep covers an unattended store; opening this list does it now.
 await expirePendingOrders()
 const { rows, total } = await paymentsStore.queryPage({
    q: filters.q,
    page: filters.page,
    pageSize: ADMIN_PAYMENTS_PAGE_SIZE,
  })

  return {
    payments: rows.map(paymentAttemptToListItem),
    total,
  }
}
