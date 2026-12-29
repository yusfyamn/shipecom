/** How often an unattended store looks for checkouts left unpaid past a day. */
export const SWEEP_INTERVAL_MS = 60 * 60 * 1000

/**
 * Run the sweep once now and again on a fixed interval. The timer is not kept
 * alive on its own, so it never holds the process open, and it is started at
 * most once. A sweep that throws is swallowed: the next one retries it, and a
 * thrown error here would take the server down with it.
 */
export function sweepAbandonedOrders(sweep: () => Promise<unknown>, intervalMs = SWEEP_INTERVAL_MS): void {
 if ((globalThis as SweepState).__shipecomSweep) return
 ;(globalThis as SweepState).__shipecomSweep = true
 const run = () => {
 void sweep().catch(() => {})
 }
 run()
 const timer = setInterval(run, intervalMs)
 timer.unref?.()
}

type SweepState = typeof globalThis & { __shipecomSweep?: boolean }
