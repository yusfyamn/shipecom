"use client"

import { AdminEmptyState } from "@/components/admin/shared/admin-empty-state"
import {
  AdminMobileList,
  AdminMobileListRow,
  AdminMobileListSkeleton,
} from "@/components/admin/shared/admin-mobile-list"
import {
  formatCurrency,
  formatOrderListDateTime,
  PaymentStatusListBadge,
} from "@/components/admin/shared/order-list-helpers"
import { adminRoutes } from "@/config/admin-routes"
import type { PaymentAttemptListItem } from "@/features/payments/types"
import { Wallet } from "@/lib/admin/icons"
import { paymentCopy as copy } from "@/features/payments/copy"
import { PaymentRowActionsMenu } from "./payment-row-actions-menu"

type Props = {
 payments: PaymentAttemptListItem[]
 loading: boolean
 hasActiveFilter: boolean
 onResetFilters: () => void
 onCancel: (id: string) => void
}

export function PaymentsMobileSection({ payments, loading, hasActiveFilter, onResetFilters, onCancel }: Props) {
  return (
    <div className="lg:hidden">
      {loading ? (
        <AdminMobileListSkeleton rows={8} />
      ) : payments.length === 0 ? (
        <div className="px-4 py-10">
          <AdminEmptyState
            icon={Wallet}
 title={copy.empty}
 description={hasActiveFilter ? copy.noMatch : copy.noneYet}
            onClearFilters={hasActiveFilter ? onResetFilters : undefined}
          />
        </div>
      ) : (
        <AdminMobileList>
          {payments.map((payment) => {
            const secondary = [payment.customerEmail, formatOrderListDateTime(payment.createdAt)]
              .filter(Boolean)
              .join(" · ")
            return (
              <AdminMobileListRow
                key={payment.id}
                href={adminRoutes.orderDetail(payment.id)}
                primary={
                  <>
                    <span className="font-mono">#{payment.displayId}</span>
                    <span> · {payment.customerName}</span>
                  </>
                }
                secondary={secondary}
 trailing={
 <div className="flex flex-col items-end gap-1">
 <span className="tabular-nums text-body-medium">{formatCurrency(payment.totalAmount, payment.currencyCode)}</span>
 <PaymentStatusListBadge status={payment.paymentStatus} />
 </div>
 }
 aside={<PaymentRowActionsMenu payment={payment} onCancel={() => onCancel(payment.id)} />}
 />
            )
          })}
        </AdminMobileList>
      )}
    </div>
  )
}
