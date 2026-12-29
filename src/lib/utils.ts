import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { minorDigits, minorFactor } from "@/config/currency"
import { getAdminCurrencyCode, localeForCurrency } from "@/config/store"

export function cn(...inputs: ClassValue[]) {
 return twMerge(clsx(inputs))
}

/**
 * Amount in the currency's minor units. Without an explicit currency this
 * reads the one the store charges in, so a client list and a server page
 * agree. A row that names its own currency (an order placed before a switch)
 * passes it in.
 */
export function formatPrice(amountMinor: number, currency?: string): string {
 const code = (currency ?? getAdminCurrencyCode()).toUpperCase()
 const digits = minorDigits(code)
 return new Intl.NumberFormat(localeForCurrency(code), {
 style: "currency",
 currency: code,
 minimumFractionDigits: digits,
 maximumFractionDigits: digits,
 }).format(amountMinor / minorFactor(code))
}
