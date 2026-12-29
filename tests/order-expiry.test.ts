/**
 * The timer that returns stock from unpaid checkouts. It has no database, so it
 * runs anywhere. It must fire once straight away, again on its interval, and
 * never be started twice.
 *
 * Run: npm run test
 */
import assert from "node:assert/strict"
import { describe, it } from "node:test"
import { sweepAbandonedOrders } from "@/server/db/order-expiry"

describe("sweepAbandonedOrders", () => {
 it("runs immediately, repeats on the interval, and starts only once", async () => {
 const realInterval = globalThis.setInterval
 const delays: number[] = []
 globalThis.setInterval = ((fn: () => void, ms?: number) => {
 delays.push(ms ?? 0)
 fn()
 return 0 as unknown as ReturnType<typeof setInterval>
 }) as typeof setInterval

 let runs = 0
 try {
 sweepAbandonedOrders(async () => {
 runs += 1
 }, 1_000)
 sweepAbandonedOrders(async () => {
 runs += 1
 }, 1_000)
 // The immediate call is a promise; let it settle before counting.
 await new Promise((resolve) => setTimeout(resolve, 0))
 } finally {
 globalThis.setInterval = realInterval
 }

 assert.deepEqual(delays, [1_000])
 // Once now, once from the single timer. The second call added nothing.
 assert.equal(runs, 2)
 })
})
