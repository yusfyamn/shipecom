"use client"

import type { SyntheticEvent } from "react"
import { Ban, Eye, MoreHorizontal } from "@/lib/admin/icons"
import {
 DropdownMenu,
 DropdownMenuContent,
 DropdownMenuItem,
 DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { adminSurface } from "@/lib/admin/ui/surface-classes"
import { adminRoutes } from "@/config/admin-routes"
import { useAdminRouter } from "@/lib/admin/use-admin-router"
import type { PaymentAttemptListItem } from "@/features/payments/types"
import { paymentCopy as copy } from "@/features/payments/copy"

type Props = {
 payment: PaymentAttemptListItem
 onCancel: () => void
}

/** A pending attempt still holds the stock it reserved. Cancelling returns it. */
function canCancel(payment: PaymentAttemptListItem): boolean {
 return payment.paymentStatus === "pending" && payment.orderStatus !== null && payment.orderStatus !== "cancelled"
}

export function PaymentRowActionsMenu({ payment, onCancel }: Props) {
 const router = useAdminRouter()
 const stop = (e: SyntheticEvent) => e.stopPropagation()

 return (
 <DropdownMenu>
 <DropdownMenuTrigger
 data-skip-row-expand
 className={adminSurface.listRowActionsTrigger}
 aria-label={copy.rowActions}
 onClick={stop}
 >
 <MoreHorizontal className="size-4" strokeWidth={1.75} aria-hidden />
 </DropdownMenuTrigger>
 <DropdownMenuContent
 align="end"
 sideOffset={6}
 className="w-48 p-1"
 onClick={stop}
 onPointerDown={stop}
 >
 <DropdownMenuItem onClick={() => router.push(adminRoutes.orderDetail(payment.id))}>
 <Eye className="size-4 shrink-0 opacity-80" strokeWidth={1.75} aria-hidden />
 <span className="flex-1 truncate">{copy.viewOrder}</span>
 </DropdownMenuItem>
 {canCancel(payment) ? (
 <DropdownMenuItem variant="destructive" onClick={onCancel}>
 <Ban className="size-4 shrink-0 opacity-80" strokeWidth={1.75} aria-hidden />
 <span className="flex-1 truncate">{copy.cancelOrder}</span>
 </DropdownMenuItem>
 ) : null}
 </DropdownMenuContent>
 </DropdownMenu>
 )
}
