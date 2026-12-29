"use client"

import { ClipboardCheck as SectionIcon } from "lucide-react"
import { useState } from "react"
import { adminSurface } from "@/lib/admin/ui/surface-classes"
import {
 Select,
 SelectContent,
 SelectItem,
 SelectTrigger,
 SelectValue,
} from "@/components/ui/select"
import { ORDER_STATUS_OPTIONS } from "@/features/orders/status"
import { OrderStatusSelectLabel } from "@/components/admin/shared/admin-order-status-badge"
import { AdminModal, AdminModalBody, AdminModalFooter, AdminModalHeader } from "@/components/admin/shared/admin-modal"
import { DetailSection } from "./detail-section"
import { FulfillmentTimeline } from "./fulfillment-timeline"
import type { OrderDetailMeta } from "./types"
import { orderCopy as copy } from "@/features/orders/copy"

type Props = {
 status: string
 paymentStatus: string
 meta: OrderDetailMeta
 onStatusChange: (status: string, refundReason?: string) => void
}

export function OrderDetailStatusSection({ status, paymentStatus, meta, onStatusChange }: Props) {
 const isRefunded = status === "refunded"
 const canRefund = !isRefunded && status !== "cancelled" && ["captured", "paid"].includes(paymentStatus)
 const [refundOpen, setRefundOpen] = useState(false)
 const [reason, setReason] = useState("")

 const handleSelect = (val: string | null) => {
 if (!val || val === status) return
 if (val === "refunded" && canRefund) {
 setReason("")
 setRefundOpen(true)
 return
 }
 onStatusChange(val)
 }

 const confirmRefund = () => {
 setRefundOpen(false)
 onStatusChange("refunded", reason.trim())
 setReason("")
 }

 return (
 <DetailSection icon={SectionIcon} title={copy.detail.orderStatus}>
<div data-payment-status={paymentStatus} className="admin-order-status-body space-y-3">
 <FulfillmentTimeline status={status} />
        <Select disabled={isRefunded} value={status} onValueChange={handleSelect}>
          <SelectTrigger className="w-full min-w-0">
            <SelectValue>
              <OrderStatusSelectLabel status={status} />
            </SelectValue>
          </SelectTrigger>
          <SelectContent>
            {ORDER_STATUS_OPTIONS.map((o) => (
              <SelectItem key={o.value} value={o.value}>
                <OrderStatusSelectLabel status={o.value} label={o.label} />
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
 {canRefund && (
 <button type="button" className={adminSurface.primaryBtnSm} data-testid="refund-open" onClick={() => handleSelect("refunded")}>
 {copy.detail.refundTitle}
 </button>
 )}

 {isRefunded && meta.refund ? (
 <div className="space-y-1 rounded-md bg-muted px-3 py-2.5 text-caption-1-regular text-muted-foreground">
 <p data-testid="refund-recorded" className="text-body-medium text-foreground">{copy.detail.markedRefunded}</p>
 {meta.refund.reason ? <p>{copy.detail.reason} {meta.refund.reason}</p> : null}
 {meta.refund.stockRestored ? <p className="text-emerald-600">{copy.detail.stockRestored}</p> : null}
 </div>
 ) : null}
 </div>
 <AdminModal open={refundOpen} onClose={() => setRefundOpen(false)} size="sm">
 <AdminModalHeader
 title={copy.detail.refundTitle}
 description={copy.detail.refundDescription}
 onClose={() => setRefundOpen(false)}
 />
 <AdminModalBody>
 <label className="flex flex-col gap-1.5 text-caption-1-regular text-muted-foreground">
 {copy.detail.reasonLabel}
 <textarea
 rows={3}
 maxLength={280}
 value={reason}
 onChange={(event) => setReason(event.target.value)}
 placeholder={copy.detail.optional}
 className="w-full resize-none rounded-lg border border-input bg-transparent px-2.5 py-2 text-body-regular text-foreground outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
 />
 </label>
 </AdminModalBody>
 <AdminModalFooter>
 <button type="button" className="admin-modal-cancel" onClick={() => setRefundOpen(false)}>
 {copy.detail.cancel}
 </button>
 <button type="button" className={adminSurface.primaryBtnSm} data-testid="refund-confirm" onClick={confirmRefund}>
 {copy.detail.markRefunded}
 </button>
 </AdminModalFooter>
 </AdminModal>
 </DetailSection>
 )
}
