"use client"

import { adminListRowHover, adminListRowPad, isInteractiveRowTarget } from "@/components/admin/shared/admin-list-utils"
import { formatCurrency, formatOrderListDateTime, PaymentStatusListBadge } from "@/components/admin/shared/order-list-helpers"
import { adminRoutes } from "@/config/admin-routes"
import { useAdminRouter } from "@/lib/admin/use-admin-router"
import { adminSurface } from "@/lib/admin/ui/surface-classes"
import type { PaymentAttemptListItem } from "@/features/payments/types"
import { cn } from "@/lib/utils"
import { PaymentRowActionsMenu } from "./payment-row-actions-menu"

type Props = {
 payment: PaymentAttemptListItem
 onCancel: () => void
}

export function PaymentTableRow({ payment, onCancel }: Props) {
  const router = useAdminRouter()
  const rowPad = adminListRowPad.collapsed

  return (
    <tr
      data-slot="table-row"
      className={cn("cursor-pointer border-b transition-colors", adminListRowHover)}
      onClick={(e) => {
        if (isInteractiveRowTarget(e.target)) return
        router.push(adminRoutes.orderDetail(payment.id))
      }}
    >
      <td className={cn(rowPad, "whitespace-nowrap align-middle font-mono text-caption-1-regular")}>
        #{payment.displayId}
      </td>
      <td className={cn(rowPad, "min-w-0 align-middle")}>
        <span className="block truncate text-body-medium" title={payment.customerName}>
          {payment.customerName}
        </span>
        <span className="block truncate text-caption-1-regular text-muted-foreground" title={payment.customerEmail}>
          {payment.customerEmail}
        </span>
      </td>
      <td className={cn(rowPad, adminSurface.tableColHideMd, "align-middle")}>
        <PaymentStatusListBadge status={payment.paymentStatus} />
      </td>
      <td className={cn(rowPad, "align-middle tabular-nums text-body-2-regular")}>
        {formatCurrency(payment.totalAmount, payment.currencyCode)}
      </td>
 <td className={cn(rowPad, adminSurface.tableColHideLg, "align-middle text-body-2-regular text-muted-foreground")}>
 {formatOrderListDateTime(payment.createdAt)}
 </td>
 <td className={cn(rowPad, adminSurface.tableColActions, "align-middle")}>
 <PaymentRowActionsMenu payment={payment} onCancel={onCancel} />
 </td>
 </tr>
  )
}
