export type ProductRow = {
 id: string
 title: string
 handle: string
 status: string
 sku: string | null
 barcode: string | null
 stockQuantity: number
 priceAmountMinor: number
 compareAtAmountMinor: number | null
 thumbnailUrl: string | null
 categoryName: string | null
 storefrontUrl: string
}
