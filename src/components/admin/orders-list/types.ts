import type { AdminOrdersPageData } from "@/features/orders/types"
import type { AdminOrdersFilters } from "@/features/orders/filters"

export type AdminOrdersListProps = {
  initialFilters: AdminOrdersFilters
  initialData: AdminOrdersPageData
}
