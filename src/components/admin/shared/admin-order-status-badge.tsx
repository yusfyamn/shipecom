import { Badge } from "@/components/ui/badge"
import { ORDER_STATUS_DOT_COLOR, orderStatusLabel } from "@/features/orders/status"
import { ADMIN_STATUS_TONE, type AdminStatusTone } from "@/lib/admin/ui/status-tone"
import { cn } from "@/lib/utils"

/** Order status to the shared status palette. */
const ORDER_STATUS_TONE: Record<string, AdminStatusTone> = {
 pending: "warning",
 processing: "cyan",
 shipped: "purple",
 delivered: "success",
 completed: "success",
 cancelled: "danger",
 refunded: "orange",
}

function OrderStatusDot({
  status,
  className,
}: {
  status: string
  className?: string
}) {
  const color = ORDER_STATUS_DOT_COLOR[status] ?? "var(--fg-muted)"
  return (
    <span
      aria-hidden
      className={cn("size-2 shrink-0 rounded-full", className)}
      style={{ backgroundColor: color }}
    />
  )
}

export function OrderStatusSelectLabel({
  status,
  label,
  showDot = true,
  className,
}: {
  status: string
  label?: string
  /** Pill trigger — arka plan zaten renkli */
  showDot?: boolean
  className?: string
}) {
  return (
    <span className={cn("flex min-w-0 items-center gap-1.5", className)}>
      {showDot ? <OrderStatusDot status={status} /> : null}
      <span className="truncate">{label ?? orderStatusLabel(status)}</span>
    </span>
  )
}

/** Order list — shipping status as a colored badge, no dot. */
export function OrderFulfillmentListLabel({
 status,
 className,
}: {
 status: string
 className?: string
}) {
 return (
 <Badge
 variant="outline"
 data-order-status={status}
 className={cn(
 "admin-status-badge admin-status-badge--sm w-fit max-w-full",
 ADMIN_STATUS_TONE[ORDER_STATUS_TONE[status] ?? "muted"],
 className,
 )}
 >
 <span className="truncate">{orderStatusLabel(status)}</span>
 </Badge>
 )
}
