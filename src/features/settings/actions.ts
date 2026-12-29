"use server"

import { revalidatePath } from "next/cache"
import { requirePermission } from "@/server/auth/permissions"
import { updateStoreSettings } from "@/server/db/store-settings"

export async function saveStoreSettingsAction(formData: FormData) {
  await requirePermission("settings")
  await updateStoreSettings({
 name: formData.get("name"),
 currency: formData.get("currency"),
 announcement: formData.get("announcement"),
    featuredCollection: formData.get("featuredCollection"),
 shippingDetail: formData.get("shippingDetail"),
 returnsDetail: formData.get("returnsDetail"),
 email: formData.get("email"),
 shippingFee: formData.get("shippingFee"),
  })
  revalidatePath("/(panel)", "layout")
}
