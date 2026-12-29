"use client"

import Link from "next/link"
import { AdminListCard } from "@/components/admin/shared/admin-list-card"
import { AdminPagination } from "@/components/admin/shared/admin-pagination"
import { adminRoutes } from "@/config/admin-routes"
import { PaymentsDesktopTable } from "./payments-desktop-table"
import { PaymentsMobileSection } from "./payments-mobile-section"
import { PaymentsToolbar } from "./payments-toolbar"
import { PAYMENTS_PAGE_SIZE } from "./constants"
import type { AdminPaymentsListProps } from "./types"
import { usePaymentsListNavigation } from "./use-payments-list-navigation"
import { paymentCopy as copy } from "@/features/payments/copy"

export function AdminPaymentsList(props: AdminPaymentsListProps) {
  const ctrl = usePaymentsListNavigation(props)

  return (
    <div className="flex flex-col gap-5">
      <p className="text-body-2-regular text-muted-foreground">
 {copy.intro}{" "}
 <Link href={adminRoutes.abandonedCarts} className="text-foreground underline underline-offset-2">
 {copy.abandonedCarts}
 </Link>{" "}
 {copy.section}
      </p>

      <PaymentsToolbar
        filters={ctrl.filters}
 filtersRef={ctrl.filtersRef}
 refreshing={ctrl.refreshing}
        lastUpdated={ctrl.lastUpdated}
        onNavigate={ctrl.navigateFilters}
        onRefresh={ctrl.refresh}
        onResetFilters={ctrl.resetFilters}
      />

 <AdminListCard
 footer={
          ctrl.total > PAYMENTS_PAGE_SIZE ? (
            <AdminPagination
              page={ctrl.filters.page}
              totalPages={ctrl.totalPages}
              totalCount={ctrl.total}
              pageSize={PAYMENTS_PAGE_SIZE}
              disabled={ctrl.isPending}
              onPageChange={(p) => ctrl.navigateFilters({ ...ctrl.filters, page: p })}
            />
          ) : null
        }
      >
 <PaymentsDesktopTable
 payments={ctrl.payments}
 loading={ctrl.loading}
 hasActiveFilter={ctrl.hasActiveFilter}
 onResetFilters={ctrl.resetFilters}
 onCancel={ctrl.cancelOrder}
 />
 <PaymentsMobileSection
 payments={ctrl.payments}
 loading={ctrl.loading}
 hasActiveFilter={ctrl.hasActiveFilter}
 onResetFilters={ctrl.resetFilters}
 onCancel={ctrl.cancelOrder}
 />
      </AdminListCard>
    </div>
  )
}
