"use client"

import { Badge } from "@/components/ui/badge"
import { ADMIN_STATUS_TONE } from "@/lib/admin/ui/status-tone"
import { cn, formatPrice } from "@/lib/utils"
import { formatAdminDate, formatAdminTime } from "@/lib/admin/format/locale"
import { orderCopy as copy } from "@/features/orders/copy"
const LIST_BADGE_COMPACT = cn(
  "admin-status-badge admin-status-badge--sm flex w-fit items-center rounded-full px-2 py-0.5 text-caption-2-medium",
)

export const ORDER_LIST_MUTED_BADGE_CLASS = cn(LIST_BADGE_COMPACT, ADMIN_STATUS_TONE.muted)

export function formatCurrency(amount: number, currency?: string) {
 return formatPrice(amount, currency)
}

export function formatOrderListDateTime(value: string | Date) {
  const d = new Date(value)
  const date = formatAdminDate(d, { day: "2-digit", month: "2-digit", year: "numeric" })
  const time = formatAdminTime(d, { hour: "2-digit", minute: "2-digit" })
  return `${date} - ${time}`
}


export function orderItemQuantityTotal(items: { quantity?: number }[] | undefined): number {
  if (!items?.length) return 0
  return items.reduce((sum, item) => sum + Math.max(0, item.quantity ?? 1), 0)
}

/** A count is a fact, not a state, so it stays plain text. A badge here would
 read as a second status next to the fulfillment pill. */
export function OrderItemCountBadge({ count }: { count: number }) {
 return (
 <span className="text-caption-1-regular text-muted-foreground tabular-nums">
 {count > 0 ? copy.items(count) : "—"}
 </span>
 )
}

export function PaymentStatusListBadge({ status }: { status: string }) {
  switch (status) {
    case "captured":
      return (
        <Badge variant="outline" className={cn(LIST_BADGE_COMPACT, ADMIN_STATUS_TONE.success)}>
          {copy.payment.paid}
        </Badge>
      )
    case "failed":
      return (
        <Badge variant="outline" className={cn(LIST_BADGE_COMPACT, ADMIN_STATUS_TONE.danger)}>
          {copy.payment.failed}
        </Badge>
      )
    case "refunded":
      return (
        <Badge variant="outline" className={cn(LIST_BADGE_COMPACT, ADMIN_STATUS_TONE.orange)}>
          {copy.payment.refunded}
        </Badge>
      )
    case "pending":
    case "awaiting_3d":
      return (
        <Badge variant="outline" className={cn(LIST_BADGE_COMPACT, ADMIN_STATUS_TONE.warning)}>
          {copy.payment.pending}
        </Badge>
      )
    default:
      return (
        <Badge variant="outline" className={ORDER_LIST_MUTED_BADGE_CLASS}>
          {status}
        </Badge>
      )
  }
}

export function customerTypeBadge(type?: "individual" | "corporate") {
  if (type === "corporate") {
    return (
 <Badge variant="outline" className={cn(LIST_BADGE_COMPACT, ADMIN_STATUS_TONE.muted, "w-fit rounded-md")}>
 {copy.business}
 </Badge>
    )
  }
  if (type === "individual") {
    return (
      <Badge variant="outline" className="w-fit text-caption-2-medium">
        {copy.individual}
      </Badge>
    )
  }
  return null
}
