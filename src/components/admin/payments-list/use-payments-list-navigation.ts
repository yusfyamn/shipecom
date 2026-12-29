"use client"

import { useCallback } from "react"
import { toast } from "sonner"
import { useListNavigation } from "@/features/list-kit"
import { updateOrderStatusAction } from "@/features/orders/actions"
import { paymentCopy as copy } from "@/features/payments/copy"
import {
  adminPaymentsFiltersToHref,
  emptyPaymentFilters,
  hasActivePaymentFilters,
  type AdminPaymentsFilters,
} from "@/features/payments/filters"
import type { PaymentAttemptListItem } from "@/features/payments/types"
import { PAYMENTS_PAGE_SIZE } from "./constants"
import type { AdminPaymentsListProps } from "./types"

export function usePaymentsListNavigation({ initialFilters, initialData }: AdminPaymentsListProps) {
  const toHref = useCallback((next: AdminPaymentsFilters) => adminPaymentsFiltersToHref(next), [])
  const nav = useListNavigation<AdminPaymentsFilters, PaymentAttemptListItem>({
    initialFilters,
    initialData: { rows: initialData.payments, total: initialData.total },
    toHref,
    pageSize: PAYMENTS_PAGE_SIZE,
  })

  const { navigateFilters, refresh } = nav
 const resetFilters = useCallback(() => navigateFilters(emptyPaymentFilters()), [navigateFilters])
 // Cancelling runs the same status change as the order page, which returns the
 // stock the checkout reserved. The list id is the order id.
 const cancelOrder = useCallback(
 async (id: string) => {
 try {
 const result = await updateOrderStatusAction(id, { status: "cancelled" })
 if (!result.ok) throw new Error()
 toast.success(copy.cancelled)
 refresh()
 } catch {
 toast.error(copy.cancelFailed)
 }
 },
 [refresh],
 )
  const hasActiveFilter = hasActivePaymentFilters(nav.filters)

  return {
    payments: nav.rows,
    total: nav.total,
    filters: nav.filters,
    filtersRef: nav.filtersRef,
    loading: nav.loading,
    isPending: nav.isPending,
    refreshing: nav.refreshing,
    lastUpdated: nav.lastUpdated,
    hasActiveFilter,
    totalPages: nav.totalPages,
 navigateFilters: nav.navigateFilters,
 refresh: nav.refresh,
 resetFilters,
 cancelOrder,
 }
}
