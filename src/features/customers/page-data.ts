import { ADMIN_CUSTOMERS_PAGE_SIZE, type AdminCustomersFilters } from "@/features/customers/filters"
import { requirePermission } from "@/server/auth/permissions"
import type { AdminCustomersPageData } from "@/features/customers/types"
import { customersStore } from "@/server/db/customers-store"

export async function loadAdminCustomersPageData(
 filters: AdminCustomersFilters,
): Promise<AdminCustomersPageData> {
 await requirePermission("customers")
 const { rows, total } = await customersStore.queryPage({
 ...filters,
 pageSize: ADMIN_CUSTOMERS_PAGE_SIZE,
 })
 return { customers: rows, total }
}
