"use server"

import { revalidatePath } from "next/cache"
import { adminRoutes } from "@/config/admin-routes"
import { requirePermission } from "@/server/auth/permissions"
import { getStoreCurrencyCode } from "@/server/db/store-settings"
import { catalogStore } from "@/server/db/catalog/catalog-store"
import { sendCartReminder } from "@/server/services/mailer"

export type ReminderResult = { sent: number; skipped: number }

/**
 * Emails a reminder for every cart that has an address and marks those as
 * sent. Carts without an email, and carts the provider rejects, are skipped
 * and stay "awaiting" so they can be retried.
 */
export async function sendCartRemindersAction(ids: string[]): Promise<ReminderResult> {
 await requirePermission("operations")
 const carts = await catalogStore.abandonedCartsByIds(ids)
 const currency = await getStoreCurrencyCode()
 const delivered: string[] = []
 let skipped = 0

 for (const cart of carts) {
 if (!cart.customerEmail.trim()) {
 skipped++
 continue
 }
 const ok = await sendCartReminder({
 email: cart.customerEmail,
 itemsCount: cart.itemsCount,
 totalMinor: cart.totalAmountMinor,
 currency,
 })
 if (ok) delivered.push(cart.id)
 else skipped++
 }

 if (delivered.length > 0) await catalogStore.markCartRemindersSent(delivered)
 revalidatePath(adminRoutes.abandonedCarts)
 return { sent: delivered.length, skipped }
}
