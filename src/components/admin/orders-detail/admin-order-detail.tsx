"use client"

import { OrderFulfillmentListLabel } from "@/components/admin/shared/admin-order-status-badge"
import { formatOrderListDateTime } from "@/components/admin/order-list/list-display"
import { useState } from "react"
import { orderCopy as copy } from "@/features/orders/copy"
import { useAdminCrumb } from "@/components/admin/shared/admin-crumb"
import { OrderDetailActivitySection } from "./order-detail-activity-section"
import { OrderDetailCustomerCard } from "./order-detail-customer-card"
import { OrderDetailItemsSection } from "./order-detail-items-section"
import { OrderDetailPaymentSection } from "./order-detail-payment-section"
import { OrderDetailStatusSection } from "./order-detail-status-section"
import { OrderDetailTrackingSection } from "./order-detail-tracking-section"
import { useOrderDetailMutations } from "./use-order-detail-mutations"
import type { OrderActivityItem, OrderDetailMeta, OrderDetailOrder } from "./types"

export function AdminOrderDetail({
  order,
  activity,
}: {
  order: OrderDetailOrder
  activity: OrderActivityItem[]
}) {
  const meta = (order.metadata ?? {}) as OrderDetailMeta

 const [trackingNumber, setTrackingNumber] = useState(order.trackingNumber ?? "")
 const [cargoCompany, setCargoCompany] = useState(order.cargoCompany ?? order.shippingLabel ?? "")
 const [savingTracking, setSavingTracking] = useState(false)

 // The saved shipment comes back from the server after a refresh. Reset the
 // draft only then, so typing is not wiped on an unrelated render.
 const shipmentKey = `${order.updatedAt}|${order.trackingNumber ?? ""}|${order.cargoCompany ?? ""}|${order.shippingLabel ?? ""}`
 const [seenShipment, setSeenShipment] = useState(shipmentKey)
 if (seenShipment !== shipmentKey) {
 setSeenShipment(shipmentKey)
 setTrackingNumber(order.trackingNumber ?? "")
 setCargoCompany(order.cargoCompany ?? order.shippingLabel ?? "")
 }

  useAdminCrumb(copy.detail.orderNo(order.displayId))

  const { status, handleStatusChange, handleSaveTracking, handleSendShippingEmail } = useOrderDetailMutations(
    order.id,
    order.status,
  )

 const onStatusChange = async (newStatus: string, refundReason?: string) => {
 await handleStatusChange(newStatus, trackingNumber, cargoCompany, refundReason)
 }

  const onSaveTracking = async () => {
    setSavingTracking(true)
    try {
      await handleSaveTracking(trackingNumber, cargoCompany)
    } finally {
      setSavingTracking(false)
    }
  }

  return (
    <div className="flex min-w-0 flex-1 flex-col gap-5">
      <header className="flex flex-col gap-1">
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-xl font-semibold tracking-tight">{copy.detail.orderNo(order.displayId)}</h1>
          <OrderFulfillmentListLabel status={status} />
        </div>
        <p className="text-sm text-muted-foreground">{formatOrderListDateTime(order.createdAt)}</p>
      </header>
 <div className="grid w-full min-w-0 grid-cols-1 items-start gap-4 xl:grid-cols-[minmax(0,1fr)_22rem]">
 <div className="flex min-w-0 flex-col gap-4">
 <OrderDetailItemsSection order={order} meta={meta} />
 <OrderDetailCustomerCard order={order} />
 <OrderDetailActivitySection activity={activity} />
 </div>

 <div className="flex min-w-0 w-full flex-col gap-4">
 <OrderDetailStatusSection
 status={status}
 paymentStatus={order.paymentStatus}
 meta={meta}
 onStatusChange={(s, reason) => void onStatusChange(s, reason)}
 />
 <OrderDetailTrackingSection
 trackingNumber={trackingNumber}
 cargoCompany={cargoCompany}
 onTrackingChange={setTrackingNumber}
 onCargoChange={setCargoCompany}
 saving={savingTracking}
 sendingEmail={false}
 onSave={() => void onSaveTracking()}
 onSendEmail={() => void handleSendShippingEmail()}
 />
 <OrderDetailPaymentSection order={order} meta={meta} />
 </div>
 </div>
    </div>
  )
}
