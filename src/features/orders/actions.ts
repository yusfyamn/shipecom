"use server"

import { revalidatePath } from "next/cache"
import { adminRoutes } from "@/config/admin-routes"
import { requirePermission } from "@/server/auth/permissions"
import { ordersStore } from "@/server/db/orders-store"
import { createManualOrder, resendOrderConfirmation, setOrderStatus } from "@/features/orders/commands"
import { searchSellable } from "@/server/db/sellable-search"

export async function archiveOrderAction(id: string) {
  await requirePermission("orders")
  const order = await ordersStore.archive(id)
  if (!order) return { ok: false as const, error: "not found" }
  revalidatePath(adminRoutes.orders)
  revalidatePath(adminRoutes.orderDetail(id))
  return { ok: true as const, order }
}

/** Remove from active list (archive — orders are not hard-deleted). */
export async function deleteOrderAction(id: string) {
  return archiveOrderAction(id)
}

export async function bulkArchiveOrdersAction(ids: string[]) {
  await requirePermission("orders")
  const count = await ordersStore.bulkArchive(ids)
  revalidatePath(adminRoutes.orders)
  return { ok: true as const, count }
}

export async function updateOrderStatusAction(id: string, body: unknown) {
  await requirePermission("orders")
 const order = await setOrderStatus(id, body)
 if (!order) return { ok: false as const, error: "not found" }
 revalidatePath(adminRoutes.orders)
 revalidatePath(adminRoutes.orderDetail(id))
 // A cancelled unpaid order lives on Payments, so that list has to refresh too.
 revalidatePath(adminRoutes.paymentLogs)
 return { ok: true as const, order }
}

export async function createManualOrderAction(body: unknown) {
  await requirePermission("orders")
  const result = await createManualOrder(body)
  if (result.ok) revalidatePath(adminRoutes.orders)
  return result
}

export async function searchSellableAction(q: string) {
 await requirePermission("orders")
 return searchSellable(q)
}

export async function resendOrderConfirmationAction(id: string) {
 await requirePermission("orders")
 const result = await resendOrderConfirmation(id)
 if (result.ok) revalidatePath(adminRoutes.orderDetail(id))
 return result
}
