"use client"

import { useCallback, useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { updateOrderStatusAction } from "@/features/orders/actions"
import { orderCopy as copy } from "@/features/orders/copy"

export function useOrderDetailMutations(orderId: string, initialStatus: string) {
  const router = useRouter()
 const [status, setStatus] = useState(initialStatus)
 const [seenStatus, setSeenStatus] = useState(initialStatus)
 if (seenStatus !== initialStatus) {
 setSeenStatus(initialStatus)
 setStatus(initialStatus)
 }

  const patchOrder = useCallback(
    async (body: Record<string, unknown>) => {
      const result = await updateOrderStatusAction(orderId, body)
      if (!result.ok) throw new Error(result.error ?? copy.detail.statusFailed)
      router.refresh()
    },
    [orderId, router],
  )

 const handleStatusChange = useCallback(
 async (
 newStatus: string,
 trackingNumber: string,
 cargoCompany: string,
 refundReason?: string,
 ) => {
 try {
 await patchOrder({ status: newStatus, trackingNumber, cargoCompany, refundReason })
 setStatus(newStatus)
 toast.success(newStatus === "refunded" ? copy.detail.markedRefundedToast : copy.statusUpdated)
 } catch (error) {
 toast.error(error instanceof Error ? error.message : copy.detail.statusFailed)
 }
 },
 [patchOrder],
 )

  const handleSaveTracking = useCallback(
    async (trackingNumber: string, cargoCompany: string) => {
      try {
        await patchOrder({ status, trackingNumber, cargoCompany })
 toast.success(copy.detail.shippingSaved)
 } catch (error) {
 toast.error(error instanceof Error ? error.message : copy.detail.saveFailed)
      }
    },
    [patchOrder, status],
  )

  const handleSendShippingEmail = useCallback(async () => {
    toast.info(copy.detail.emailNotSent)
  }, [])

  return {
    status,
    setStatus,
    handleStatusChange,
    handleSaveTracking,
    handleSendShippingEmail,
  }
}
