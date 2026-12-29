import { orderStatusLabel } from "@/features/orders/status"
import { requirePermission } from "@/server/auth/permissions"
import { ordersStore } from "@/server/db/orders-store"
import type { OrderDetailOrder, OrderActivityItem } from "@/components/admin/orders-detail/types"

export async function loadOrderActivity(order: OrderDetailOrder): Promise<OrderActivityItem[]> {
 await requirePermission("orders")
 const dbEvents = await ordersStore.listEvents(order.id)
  if (dbEvents.length) {
    return dbEvents.map((evt) => {
      let title = evt.type
      let tone: OrderActivityItem["tone"] = "default"
      if (evt.type === "created") {
        title = "Order created"
        tone = "blue"
      } else if (evt.type === "archived") {
        title = "Archived"
        tone = "amber"
 } else if (evt.type === "status_changed") {
 const payload = evt.payload as { status?: string; reason?: string | null } | null
 title = payload?.status ? `Status: ${orderStatusLabel(payload.status)}` : "Status updated"
 if (payload?.status === "refunded") tone = "orange"
 }
 const payload = evt.payload as { status?: string; reason?: string | null } | null
 const reason = payload?.status === "refunded" ? payload.reason?.trim() : ""
 const detail = reason
 ? `Reason: ${reason}`
 : evt.type === "status_changed" && order.trackingNumber
 ? `Tracking: ${order.trackingNumber}`
 : undefined
      return {
        id: evt.id,
        title,
        at: evt.createdAt,
        tone,
        detail,
      }
    })
  }

  return [
    {
      id: "created",
      title: "Order created",
      at: order.createdAt,
      tone: "blue",
    },
  ]
}
