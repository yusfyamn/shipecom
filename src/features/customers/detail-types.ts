export type AdminCustomerDetail = {
  customer: {
    id: string
    email: string
    firstName: string | null
    lastName: string | null
    phone: string | null
 hasPassword: boolean
 hasPendingPasswordReset: boolean
 passwordResetExpiresAt: string | null
 marketingOptIn: boolean
    createdAt: string
    updatedAt: string
    isCheckoutLead?: boolean
  }
  addresses: Array<{
    id: string
    firstName: string
    lastName: string
    address1: string
    address2: string | null
    city: string
    province: string | null
    postalCode: string | null
    countryCode: string
    phone: string | null
    isDefaultShipping: boolean
    isDefaultBilling: boolean
    createdAt: string
  }>
  orders: Array<{
    id: string
    displayId: number | null
    status: string
    paymentStatus: string
    totalAmount: number
    currencyCode: string
    trackingNumber: string | null
    cargoCompany: string | null
    createdAt: string
    updatedAt: string
  }>
 stats: {
 ordersCount: number
 totalSpent: number
 currencyCode: string | null
 }
}
