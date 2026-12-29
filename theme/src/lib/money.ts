import { activeStore } from "./store"

/** Decimal places the store currency keeps. The yen and the won have none. */
function digitsOf(currency: string): number {
 try {
 const part = new Intl.NumberFormat("en", { style: "currency", currency })
 .formatToParts(1)
 .find((entry) => entry.type === "fraction")
 return part?.value.length ?? 0
 } catch {
 return 2
 }
}

/** Minor units as a decimal string, for feeds that want a plain number. */
export function priceDecimal(amountMinor: number): string {
 const digits = digitsOf(activeStore.currency)
 return (amountMinor / 10 ** digits).toFixed(digits)
}

/** Stored as integer minor units. Shown in the store's currency and locale. */
export function formatPrice(amountMinor: number): string {
 const currency = activeStore.currency
 const digits = digitsOf(currency)
 return new Intl.NumberFormat(activeStore.locale, {
 style: "currency",
 currency,
 minimumFractionDigits: digits,
 maximumFractionDigits: digits,
 }).format(amountMinor / 10 ** digits)
}

export function priceOf(product: { variants: { prices: { amount: number }[] }[] }): number | null {
  return product.variants[0]?.prices[0]?.amount ?? null
}
