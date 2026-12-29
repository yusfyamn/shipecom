import { eq } from "drizzle-orm"
import { findCurrency, majorToMinor } from "@/config/currency"
import { getDb } from "./drizzle"
import { storeSettings } from "./schema"

/**
 * Owner-editable store settings, one row. Defaults match the demo store so a
 * fresh install behaves before anyone opens the settings page.
 */
export type StoreSettings = {
  name: string
  locale: string
  currency: string
  announcement: string
  featuredCollection: string
 shippingDetail: string
 returnsDetail: string
 email: string
 /** Flat checkout fee in minor units. 0 means the store ships for free. */
 shippingAmountMinor: number
}

export const DEFAULT_SETTINGS: StoreSettings = {
  name: "VÄRN Studio",
  locale: "en-US",
  currency: "USD",
  announcement: "Free shipping. Returns within 14 days.",
  featuredCollection: "new-arrivals",
 shippingDetail: "Shipping is on us, on every order.",
 returnsDetail: "Unworn, tagged items can be returned within 14 days.",
 email: "",
 shippingAmountMinor: 0,
}

const ROW_ID = "store"

export async function getStoreSettings(): Promise<StoreSettings> {
  const db = getDb()
  const [row] = await db.select().from(storeSettings).where(eq(storeSettings.id, ROW_ID))
  if (row) {
 return {
 name: row.name,
 locale: row.locale,
 currency: findCurrency(row.currency)?.code.toUpperCase() ?? DEFAULT_SETTINGS.currency,
 announcement: row.announcement,
      featuredCollection: row.featuredCollection,
 shippingDetail: row.shippingDetail,
 returnsDetail: row.returnsDetail,
 email: row.email,
 shippingAmountMinor: Math.max(0, row.shippingAmountMinor),
 }
  }
  await db
    .insert(storeSettings)
    .values({ id: ROW_ID, ...DEFAULT_SETTINGS, updatedAt: new Date().toISOString() })
    .onConflictDoNothing()
  return DEFAULT_SETTINGS
}

function clean(value: unknown, max = 200): string {
  return typeof value === "string" ? value.trim().slice(0, max) : ""
}

/**
 * A typed major-unit fee ("5" or "5.50") as minor units. A missing field keeps
 * the current fee, so a save that does not ask about shipping cannot zero it.
 * A blank field is free. Junk and negatives are free too.
 */
function feeMinor(value: unknown, currency: string, current: number): number {
 if (typeof value !== "string") return current
 const text = value.trim().replace(",", ".")
 if (!text) return 0
 const minor = majorToMinor(text, currency)
 return Number.isFinite(minor) && minor > 0 ? minor : 0
}

/** The currency the store charges in, lowercase. Unknown values fall back to the default. */
export async function getStoreCurrencyCode(): Promise<string> {
 return (await getStoreSettings()).currency.toLowerCase()
}

export async function updateStoreSettings(input: Record<string, unknown>): Promise<StoreSettings> {
 const current = await getStoreSettings()
 const currency = findCurrency(clean(input.currency, 8))
 const next: StoreSettings = {
 name: clean(input.name, 120) || current.name,
 // The locale follows the currency, so a price reads the way its market
 // expects. A free-typed locale would only be a way to get that wrong.
 locale: currency?.locale ?? current.locale,
 currency: currency?.code.toUpperCase() ?? current.currency,
    announcement: clean(input.announcement, 200) || current.announcement,
    featuredCollection: clean(input.featuredCollection, 80).toLowerCase() || current.featuredCollection,
 shippingDetail: clean(input.shippingDetail, 300) || current.shippingDetail,
 returnsDetail: clean(input.returnsDetail, 300) || current.returnsDetail,
 email: clean(input.email, 200) || current.email,
 // Empty means free. A later change does not rewrite orders already placed.
 shippingAmountMinor: feeMinor(input.shippingFee, currency?.code ?? current.currency, current.shippingAmountMinor),
 }
  await getDb()
    .update(storeSettings)
    .set({ ...next, updatedAt: new Date().toISOString() })
    .where(eq(storeSettings.id, ROW_ID))
  return next
}
