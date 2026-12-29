import { StoreSettingsForm } from "@/components/admin/settings/store-settings-form"
import { loadStoreSettings } from "@/features/settings/queries"

export const dynamic = "force-dynamic"

export default async function StoreSettingsPage() {
 const { settings, collections } = await loadStoreSettings()
 return <StoreSettingsForm settings={settings} collections={collections} />
}
