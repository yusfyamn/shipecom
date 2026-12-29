import { eq } from "drizzle-orm"
import { getDb } from "@/server/db/drizzle"
import { orders } from "@/server/db/schema"
import type { OrderMetadata } from "@/server/db/schema/metadata"
import { sendOrderConfirmation } from "@/server/services/mailer"

/**
 * Send the receipt and remember how it went, on the order. No queue: a failed
 * send stays as `failed` until someone presses try-again on the order.
 * `skipped` means mail is not configured. The payment is already committed
 * by the time this runs, so a mail problem cannot un-charge the customer.
 */
export async function deliverOrderConfirmation(orderId: string): Promise<"sent" | "failed" | "skipped"> {
 const db = getDb()
 const [order] = await db.select().from(orders).where(eq(orders.id, orderId)).limit(1)
 if (!order) return "failed"
 const status = await sendOrderConfirmation({
 email: order.customerEmail,
 displayId: order.displayId,
 totalMinor: order.totalAmountMinor,
 currency: order.currencyCode,
 })
 const now = new Date().toISOString()
 const metadata: OrderMetadata = {
 ...(order.metadata ?? {}),
 confirmationEmail: { status, ...(status === "sent" ? { sentAt: now } : {}) },
 }
 await db.update(orders).set({ metadata, updatedAt: now }).where(eq(orders.id, orderId))
 return status
}
