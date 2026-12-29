import { useEffect, useState } from "react"
import { STORE, setActiveStore, type Store as ResolvedStore } from "./store"

/**
 * Store settings as the owner saved them in the panel, merged over the
 * built-in defaults in store.ts. The panel is the source of truth; these
 * helpers are how the theme reads it on the server and in the browser.
 */
export type PublicSettings = {
  name: string
  locale: string
  currency: string
  announcement: string
  featuredCollection: string
 shippingDetail: string
 returnsDetail: string
 email: string
 shippingAmountMinor?: number
}

function titleFromHandle(handle: string): string {
  return handle
    .split("-")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ")
}

export function resolveStore(settings?: Partial<PublicSettings> | null): ResolvedStore {
  if (!settings) return STORE
  const resolved = buildStore(settings)
  setActiveStore(resolved)
  return resolved
}

function buildStore(settings: Partial<PublicSettings>): ResolvedStore {
  const featuredCollection = settings.featuredCollection || STORE.featuredCollection
  return {
    ...STORE,
 name: settings.name || STORE.name,
 email: settings.email || STORE.email,
 locale: settings.locale || STORE.locale,
    currency: settings.currency || STORE.currency,
    announcement: settings.announcement || STORE.announcement,
    shippingAmountMinor: Math.max(0, settings.shippingAmountMinor ?? 0),
    featuredCollection,
    featuredCollectionTitle: titleFromHandle(featuredCollection),
    policies: {
      ...STORE.policies,
      shippingShort:
        (settings.shippingAmountMinor ?? 0) > 0 ? "Shipping charged at checkout" : STORE.policies.shippingShort,
      shippingDetail: settings.shippingDetail || STORE.policies.shippingDetail,
      returnsDetail: settings.returnsDetail || STORE.policies.returnsDetail,
    },
  }
}

let browserCache: Promise<ResolvedStore> | null = null

function loadFromBrowser(): Promise<ResolvedStore> {
  browserCache ??= fetch("/api/store/settings")
    .then((res) => (res.ok ? res.json() : null))
    .then((data: { settings?: PublicSettings } | null) => resolveStore(data?.settings))
    .catch(() => STORE)
  return browserCache
}

/** React islands: defaults instantly, panel settings as soon as they arrive. */
export function useStoreSettings(): ResolvedStore {
  const [store, setStore] = useState<ResolvedStore>(STORE)
  useEffect(() => {
    void loadFromBrowser().then(setStore)
  }, [])
  return store
}
