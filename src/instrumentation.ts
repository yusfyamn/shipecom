/**
 * Release stock held by checkouts that were never paid. This used to run only
 * when someone opened the payments list, so an unattended store kept the units
 * locked. The process itself now sweeps once an hour. One store is one
 * container, so one timer is the whole schedule; a second process would only
 * repeat a cancellation the first already made.
 */

export async function register() {
 if (process.env.NEXT_RUNTIME !== "nodejs") return
 const { sweepAbandonedOrders } = await import("@/server/db/order-expiry")
 const { expirePendingOrders } = await import("@/server/db/order-status")
 sweepAbandonedOrders(() => expirePendingOrders())
}
