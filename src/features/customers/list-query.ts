import { adminLocaleLowerCase } from "@/lib/admin/format/locale"
import type { OrderRecord } from "@/server/db/types"

/** Email when the order has one, otherwise a per-order guest key. Matches the SQL list. */
export function customerKeyFromOrder(row: OrderRecord): string {
  const email = adminLocaleLowerCase(row.customerEmail)
  if (email) return email
  return `guest:${row.id}`
}

export function orderIdsForCustomer(orders: OrderRecord[], customerId: string): string[] {
  return orders
    .filter((row) => {
      if (row.archivedAt) return false
      if (row.customerId === customerId) return true
      return customerKeyFromOrder(row) === customerId
    })
    .map((row) => row.id)
}
