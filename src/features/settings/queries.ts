import { catalogStore } from "@/server/db/catalog/catalog-store"
import { requirePermission } from "@/server/auth/permissions"
import { getStoreSettings, type StoreSettings } from "@/server/db/store-settings"

export type FeaturedCollectionOption = { handle: string; title: string }

/** Panel read. The public storefront calls `getStoreSettings` directly and must not require a session. */
export async function loadStoreSettings(): Promise<{
 settings: StoreSettings
 collections: FeaturedCollectionOption[]
}> {
 await requirePermission("settings")
 const [settings, collections] = await Promise.all([
 getStoreSettings(),
 catalogStore.collectionOptions(),
 ])
 return {
 settings,
 collections: collections
 .map((collection) => ({ handle: collection.handle, title: collection.title }))
 .sort((a, b) => a.title.localeCompare(b.title)),
 }
}
