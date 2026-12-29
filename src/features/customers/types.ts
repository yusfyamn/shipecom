export type AdminCustomerListRow = {
  id: string
  email: string
  firstName: string | null
  lastName: string | null
  phone: string | null
 hasPassword: boolean
  isCheckoutLead?: boolean
  marketingOptIn: boolean
 ordersCount: number
 totalSpent: number
 currencyCode: string | null
 createdAt: string
  updatedAt: string
}

export type AdminCustomersPageData = {
 customers: AdminCustomerListRow[]
 total: number
}

export type AdminCustomersListProps = {
  initialFilters: import("@/features/customers/filters").AdminCustomersFilters
  initialData: AdminCustomersPageData
}
