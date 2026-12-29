import { z } from "zod"
import { requirePermission } from "@/server/auth/permissions"
import { deliverOrderConfirmation } from "@/server/db/order-mail"
import { ManualOrderError } from "@/server/db/order-status"
import { ordersStore } from "@/server/db/orders-store"
import { getDb } from "@/server/db/drizzle"
import { orders } from "@/server/db/schema"
import { eq } from "drizzle-orm"

export async function getOrder(id: string) {
 await requirePermission("orders")
 return ordersStore.find(id)
}

const statusUpdate = z.object({
 status: z.enum(["pending", "processing", "shipped", "delivered", "cancelled", "refunded"]),
 trackingNumber: z.string().optional().nullable(),
 cargoCompany: z.string().optional().nullable(),
 refundReason: z.string().trim().max(280).optional().nullable(),
})

export async function setOrderStatus(id: string, body: unknown) {
 await requirePermission("orders")
 const parsed = statusUpdate.parse(body)
 return ordersStore.setStatus(id, parsed.status, {
 trackingNumber: parsed.trackingNumber,
 cargoCompany: parsed.cargoCompany,
 refundReason: parsed.refundReason,
 })
}

const createOrderBody = z.object({
  customerName: z.string().trim().min(1),
  customerEmail: z.string().trim().email().transform((value) => value.toLowerCase()),
  lines: z
    .array(z.object({ variantId: z.string().trim().min(1), quantity: z.number().int().min(1).max(20) }))
    .min(1)
    .max(30),
})

export async function createManualOrder(body: unknown) {
 await requirePermission("orders")
 const parsed = createOrderBody.parse(body)
 try {
 const order = await ordersStore.createManual(parsed)
 return { ok: true as const, order }
 } catch (error) {
 if (error instanceof ManualOrderError) return { ok: false as const, error: error.code }
 throw error
 }
}

const PAID = ["captured", "paid", "refunded"]

/** Send the receipt again. The charge is already recorded; this only touches the mail note. */
export async function resendOrderConfirmation(id: string) {
 await requirePermission("orders")
 const [order] = await getDb().select({ paymentStatus: orders.paymentStatus }).from(orders).where(eq(orders.id, id)).limit(1)
 if (!order) return { ok: false as const, error: "not found" as const }
 if (!PAID.includes(order.paymentStatus)) return { ok: false as const, error: "unpaid" as const }
 const status = await deliverOrderConfirmation(id)
 return { ok: true as const, status }
}
