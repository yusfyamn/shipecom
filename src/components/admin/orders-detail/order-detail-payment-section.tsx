"use client"

import { Wallet as SectionIcon } from "lucide-react"
import { useState } from "react"
import { PaymentStatusListBadge } from "@/components/admin/order-list/list-display"
import { resendOrderConfirmationAction } from "@/features/orders/actions"
import { orderCopy as copy } from "@/features/orders/copy"
import { CopyIdButton } from "./copy-id-button"
import { DetailRow, DetailSection } from "./detail-section"
import type { OrderDetailMeta, OrderDetailOrder } from "./types"

const PAID = ["captured", "paid", "refunded"]

function emailLabel(status: string | undefined): string {
 if (status === "sent") return copy.detail.emailSent
 if (status === "skipped") return copy.detail.emailSkipped
 return copy.detail.emailFailed
}

export function OrderDetailPaymentSection({ order, meta }: { order: OrderDetailOrder; meta: OrderDetailMeta }) {
 const paid = PAID.includes(order.paymentStatus)
 const [status, setStatus] = useState(meta.confirmationEmail?.status)
 const [busy, setBusy] = useState(false)

 async function retry() {
 setBusy(true)
 try {
 const result = await resendOrderConfirmationAction(order.id)
 if (result.ok) setStatus(result.status)
 } finally {
 setBusy(false)
 }
 }

 return (
 <DetailSection icon={SectionIcon} title={copy.detail.payment}>
 <div className="flex flex-col gap-2">
 <DetailRow label={copy.detail.status} value={<PaymentStatusListBadge status={order.paymentStatus} />} />
 <CopyIdButton label={copy.detail.orderNoLabel} value={`#${order.displayId}`} valueClassName="admin-order-no" />
 {paid ? (
 <DetailRow
 label={copy.detail.confirmationEmail}
 value={
 <span className="inline-flex items-center gap-2">
 <span>{emailLabel(status)}</span>
 {status !== "sent" ? (
 <button type="button" className="text-caption-2-medium underline disabled:opacity-50" disabled={busy} onClick={() => void retry()}>
 {busy ? copy.detail.sending : copy.detail.emailRetry}
 </button>
 ) : null}
 </span>
 }
 />
 ) : null}
 </div>
 </DetailSection>
 )
}
