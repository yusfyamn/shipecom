/** Shapes returned by the ShipEcom store API. Money is integer minor units. */

export type { VariantOption, ProductVariant, Product, ProductPage } from "./contracts"

export type Category = {
  id: string
  name: string
  handle: string
  description: string | null
  rank: number
  parent_category_id: string | null
  category_children: Category[]
}

export type CartLine = {
  productId: string
  variantId: string
  quantity: number
  unitPriceAmount: number
  title: string
  variantTitle: string
  thumbnail: string | null
  handle: string
}
