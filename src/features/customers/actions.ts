"use server"

import { revalidatePath } from "next/cache"
import { adminRoutes } from "@/config/admin-routes"
import { requirePermission } from "@/server/auth/permissions"
import { customerArchivesStore } from "@/server/db/customer-archives-store"
import { customersStore } from "@/server/db/customers-store"
import { ordersStore } from "@/server/db/orders-store"
import { orderIdsForCustomer } from "@/features/customers/list-query"

async function activeOrderIdsForCustomer(customerId: string) {
  const orders = await ordersStore.list()
  return orderIdsForCustomer(orders, customerId)
}

/** Hide customer from active list; orders unchanged. */
export async function archiveCustomerAction(customerId: string) {
  await requirePermission("customers")
  await customerArchivesStore.archiveAggregate(customerId, new Date().toISOString())
  revalidatePath(adminRoutes.customers)
  return { ok: true as const }
}

export async function bulkArchiveCustomersAction(customerIds: string[]) {
  await requirePermission("customers")
  const at = new Date().toISOString()
  for (const customerId of customerIds) {
    await customerArchivesStore.archiveAggregate(customerId, at)
  }
  revalidatePath(adminRoutes.customers)
  return { ok: true as const, count: customerIds.length }
}

/**
 * Same rule as orders: never hard-delete. Active orders are archived, then the
 * customer row (or the email/guest list key) is hidden.
 */
export async function deleteCustomerAction(customerId: string) {
  await requirePermission("customers")
  const orderIds = await activeOrderIdsForCustomer(customerId)
  let archivedCount = 0
  if (orderIds.length) {
    archivedCount = await ordersStore.bulkArchive(orderIds)
  }

  const at = new Date().toISOString()
  const removedCustomer = customerId.startsWith("cust_")
    ? await customersStore.archiveById(customerId, at)
    : 0
  if (!customerId.startsWith("cust_")) {
    await customerArchivesStore.archiveAggregate(customerId, at)
  }

  if (!archivedCount && !removedCustomer && !customerId.startsWith("cust_")) {
    revalidatePath(adminRoutes.customers)
    return { ok: true as const, archivedCount: 0, removedCustomer: false }
  }

  if (!archivedCount && !removedCustomer) {
    return { ok: false as const, error: "not_found" as const }
  }

  revalidatePath(adminRoutes.customers)
  return { ok: true as const, archivedCount, removedCustomer: removedCustomer > 0 }
}

export async function bulkDeleteCustomersAction(customerIds: string[]) {
  await requirePermission("customers")
  let archivedCount = 0
  let removedCustomers = 0

  for (const customerId of customerIds) {
    const result = await deleteCustomerAction(customerId)
    if (result.ok) {
      archivedCount += result.archivedCount
      if (result.removedCustomer) removedCustomers += 1
    }
  }

  if (!archivedCount && !removedCustomers) {
    return { ok: false as const, error: "not_found" as const }
  }

  revalidatePath(adminRoutes.customers)
  return { ok: true as const, archivedCount, removedCustomers }
}
