import { minorFactor } from "@/config/currency"
import { getAdminCurrencyCode, getAdminLocale, getDefaultAdminLocale } from "@/config/store"
import { formatPrice } from "@/lib/utils"

function compactMagnitude(value: number, locale: string): string {
  const abs = Math.abs(value)
  const maxFrac = abs >= 100 ? 0 : abs >= 10 ? 1 : 2
  return value.toLocaleString(locale, {
    minimumFractionDigits: 0,
    maximumFractionDigits: maxFrac,
  })
}

function formatCompactMinor(minor: number, locale: string, currency: string): string {
 const major = minor / minorFactor(currency)
  const abs = Math.abs(major)
  const symbol = new Intl.NumberFormat(locale, {
    style: "currency",
    currency: currency.toUpperCase(),
    currencyDisplay: "narrowSymbol",
  })
    .formatToParts(0)
    .find((p) => p.type === "currency")?.value ?? currency.toUpperCase()

  if (abs >= 1_000_000) {
    return `${symbol}${compactMagnitude(major / 1_000_000, locale)}\u00a0M`
  }
  if (abs >= 10_000) {
    return `${symbol}${compactMagnitude(major / 1_000, locale)}\u00a0K`
  }
  return formatPrice(minor, currency.toUpperCase())
}

function compactFullHint(minor: number, currency: string): string | undefined {
  const full = formatPrice(minor, currency.toUpperCase())
  const locale = typeof document !== "undefined" ? getAdminLocale() : getDefaultAdminLocale()
  const compact = formatCompactMinor(minor, locale, currency)
  return compact !== full ? full : undefined
}

/** `AdminStatCard` — compact amount, full value on hover (minor units). */
export function adminStatCardMoneyMinor(minor: number) {
 const currency = typeof document !== "undefined" ? getAdminCurrencyCode() : "usd"
 const locale = typeof document !== "undefined" ? getAdminLocale() : getDefaultAdminLocale()
 return {
 value: formatCompactMinor(minor, locale, currency),
 valueTitle: compactFullHint(minor, currency),
 numericFormat: (value: number) => formatCompactMinor(Math.round(value), locale, currency),
 }
}
