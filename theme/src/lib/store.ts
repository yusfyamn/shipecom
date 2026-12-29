/**
 * Built-in defaults for the storefront. The owner edits the real values in
 * the panel (Store settings); the theme reads them from /api/store/settings
 * and these defaults only cover the first paint and an unreachable API.
 */
export type Store = {
  name: string
  short: string
  email: string
  locale: string
  currency: string
  featuredCollection: string
  featuredCollectionTitle: string
  announcement: string
  shippingAmountMinor: number
  policies: {
    shippingShort: string
    shippingDetail: string
    returnsShort: string
    returnsDetail: string
    paymentShort: string
    paymentDetail: string
  }
}

export const STORE: Store = {
 name: "VÄRN Studio",
 short: "VÄRN",
 /** Empty until the owner sets one in Store settings. */
 email: "",
  locale: "en-US",
  currency: "USD",
  featuredCollection: "new-arrivals",
  featuredCollectionTitle: "New arrivals",
  announcement: "Free shipping. Returns within 14 days.",
  /** Flat checkout fee in minor units. 0 means free. The panel is the source of truth. */
  shippingAmountMinor: 0,
  policies: {
    shippingShort: "Free shipping",
    shippingDetail: "Shipping is on us, on every order.",
    returnsShort: "14 day returns",
    returnsDetail: "Unworn, tagged items can be returned within 14 days.",
    paymentShort: "Secure payment",
    paymentDetail: "Payment is handled by our payment provider. Card details never touch our servers.",
  },
}

/** Live settings holder. Starts at the defaults; panel settings replace it when they load. */
export let activeStore: typeof STORE = STORE

export function setActiveStore(next: typeof STORE) {
  activeStore = next
}
