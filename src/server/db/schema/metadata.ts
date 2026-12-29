/**
 * The JSON documents stored in `jsonb` columns, named so a reader can see which
 * keys exist without grepping for them. Postgres still stores plain JSON; these
 * types are the contract the code reads and writes.
 *
 * Product content that has no column of its own lives in `products.metadata`.
 * Variant prices and stock do not — they are rows in `product_variants`.
 */

export type ProductOptionLabels = {
 color: string
 size: string
 material: string
 style: string
}

/** Another product linked to this one, shown as a swatch on the product page. */
export type VariantMember = ProductOptionLabels & {
 handle: string
 title: string
}

export type ProductMetadata = {
 variantOptions?: Record<string, { title: string; value: string }[]>
 galleryUrls: string[]
 videoUrl: string
 documentUrls: string[]
 shippingNotes: string
 deliveryNotes: string
 careNotes: string
 dimensions: { width: string; height: string; depth: string; weight: string; material: string }
 seo: { title: string; description: string; keywords: string }
 optionLabels: ProductOptionLabels
 variants: VariantMember[]
 relatedProductIds: string[]
}

/** The delivery address copied onto an order at checkout, plus the promo applied. */
export type OrderMetadata = {
 address?: {
 first_name?: string
 last_name?: string
 email?: string
 phone?: string | null
 address_1?: string | null
 city?: string | null
 province?: string | null
 postal_code?: string | null
 country_code?: string
 }
 promoCode?: string | null
 /** Set at checkout, cleared once the redemption is given back on refund or cancel. */
 campaignId?: string | null
 discountMinor?: number
 /** The flat shipping fee copied onto this order. Later changes to the store fee do not rewrite it. */
 shippingMinor?: number
 /** Receipt after a captured payment. Failed means the merchant can send it again from the order. */
 confirmationEmail?: { status: "sent" | "failed" | "skipped"; sentAt?: string }
 refund?: { refundedAt: string; reason: string | null; stockRestored: boolean }
}

/** A free-form note attached to an order timeline entry. */
export type OrderEventPayload = Record<string, unknown>

/** One line of a cart left at checkout, priced when it was saved. */
export type CartItem = {
 variantId: string
 quantity: number
 title: string
 unitAmountMinor: number
}
