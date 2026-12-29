import { getAdminLocale, getDefaultAdminLocale } from "@/config/store"

/** Server-side formatting locale (matches default market until per-request store context exists). */
export const ADMIN_LOCALE = getDefaultAdminLocale()

export function adminLocaleLowerCase(value: string, locale: string = ADMIN_LOCALE): string {
  return value.trim().toLocaleLowerCase(locale)
}

export function formatAdminNumber(value: number, options?: Intl.NumberFormatOptions): string {
  const locale = typeof document !== "undefined" ? getAdminLocale() : ADMIN_LOCALE
  return value.toLocaleString(locale, options)
}

export function formatAdminDate(value: Date | string, options?: Intl.DateTimeFormatOptions): string {
  const locale = typeof document !== "undefined" ? getAdminLocale() : ADMIN_LOCALE
  const d = typeof value === "string" ? new Date(value) : value
  return d.toLocaleDateString(locale, options)
}

export function formatAdminTime(value: Date | string, options?: Intl.DateTimeFormatOptions): string {
  const locale = typeof document !== "undefined" ? getAdminLocale() : ADMIN_LOCALE
  const d = typeof value === "string" ? new Date(value) : value
  return d.toLocaleTimeString(locale, options)
}
