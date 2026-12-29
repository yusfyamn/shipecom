import { getStoreSettings } from "@/server/db/store-settings"

/** Public store settings the storefront renders with. */
export async function GET() {
  const settings = await getStoreSettings()
  return Response.json({ settings })
}
