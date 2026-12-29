export type OrderItem = {
  variantId?: string
  productId?: string
  productHandle?: string
  name?: string
  sku?: string
  barcode?: string
  quantity: number
  price?: number
  unitPriceAmount?: number
  imageUrl?: string
  thumbnailUrl?: string
}

export type ShippingAddress = {
  customerType?: "individual" | "corporate"
  firstName?: string
  lastName?: string
  address1?: string
  address2?: string
  neighborhood?: string
  city?: string
  province?: string
  postalCode?: string
  countryCode?: string
  phone?: string
  company?: string
  taxId?: string
  taxOffice?: string
  nationalId?: string
}

export type OrderFinancialMeta = {
  subtotalAmount?: number
  shippingAmount?: number
  discountAmount?: number
  promoCode?: string | null
  installmentCount?: number
  installmentTotalAmount?: number
  paymentMethod?: string
}
