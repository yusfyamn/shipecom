import brand from "./brand.json"
import { findCurrency } from "@/config/currency"

export const APP_NAME = brand.displayName

/** The one store this deployment runs. Its currency is chosen in Store settings. */
export type StoreMarket = {
  id: string
  name: string
  /** BCP 47 */
  locale: string
  /** ISO 4217 (lowercase in API payloads) */
  currency: string
  domain?: string
}

export const DEFAULT_STORE_MARKET: StoreMarket = {
  id: "default",
  name: APP_NAME,
  locale: "en-US",
  currency: "usd",
}

/** BCP 47 locale that formats a currency the way its own market expects. */
export function localeForCurrency(currencyCode: string): string {
 return findCurrency(currencyCode)?.locale ?? DEFAULT_STORE_MARKET.locale
}

/** The Astro storefront. Panel links open this, not the admin origin. */
export function storefrontOrigin(): string {
  return process.env.STOREFRONT_URL?.trim().replace(/\/$/, "") || "http://127.0.0.1:4322"
}

export function getAdminCurrencyCode(): string {
  if (typeof document !== "undefined") {
    const raw = document.documentElement.dataset.adminCurrency?.trim()
    if (raw) return raw.toLowerCase()
  }
  return DEFAULT_STORE_MARKET.currency
}

export function getAdminLocale(): string {
  if (typeof document !== "undefined") {
    const raw = document.documentElement.dataset.adminLocale?.trim()
    if (raw) return raw
  }
  return localeForCurrency(getAdminCurrencyCode())
}

/** Server components / API — no DOM */
export function getDefaultAdminLocale(): string {
  return DEFAULT_STORE_MARKET.locale
}

export function getDefaultAdminCurrency(): string {
  return DEFAULT_STORE_MARKET.currency
}
