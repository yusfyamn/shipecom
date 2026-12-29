"use client"

import type { PaymentAttemptListItem } from "@/features/payments/types"
import { Wallet } from "@/lib/admin/icons"
import { ListTableBody } from "@/features/list-kit/list-table-body"
import { PAYMENTS_TABLE_COL_SPAN } from "./constants"
import { PaymentTableRow } from "./payment-table-row"

type Props = {
 payments: PaymentAttemptListItem[]
 loading: boolean
 hasActiveFilter: boolean
 onResetFilters: () => void
 onCancel: (id: string) => void
}

export function PaymentsTableRows({ payments, loading, hasActiveFilter, onResetFilters, onCancel }: Props) {
  return (
    <ListTableBody
      loading={loading}
      empty={payments.length === 0}
      colSpan={PAYMENTS_TABLE_COL_SPAN}
      emptyIcon={Wallet}
      emptyTitle="No payment attempts"
      emptyDescription={
        hasActiveFilter ? "No matching records for your search." : "No failed or incomplete payment attempts."
      }
      onClearFilters={hasActiveFilter ? onResetFilters : undefined}
    >
 {payments.map((payment) => (
 <PaymentTableRow key={payment.id} payment={payment} onCancel={() => onCancel(payment.id)} />
 ))}
    </ListTableBody>
  )
}
