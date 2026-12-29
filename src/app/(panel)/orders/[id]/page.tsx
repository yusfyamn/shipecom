import { notFound } from "next/navigation"
import { AdminOrderDetail } from "@/components/admin/orders-detail/admin-order-detail"
import { getOrder } from "@/features/orders/commands"
import { loadOrderActivity } from "@/features/orders/order-activity"

export default async function OrderDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const order = await getOrder(id).catch(() => null)
  if (!order) notFound()
  const activity = await loadOrderActivity(order)

  return <AdminOrderDetail order={order} activity={activity} />
}
