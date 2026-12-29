import type { ReactNode } from "react"
import { AdminShell } from "@/components/admin/shared/admin-shell"
import { readAdminSession } from "@/server/auth/session"
import { DEFAULT_SETTINGS, getStoreSettings } from "@/server/db/store-settings"
import { loadPanelNotices } from "@/features/notifications/load"
import { storefrontOrigin } from "@/config/store"

export const dynamic = "force-dynamic"

export default async function AdminLayout({ children }: { children: ReactNode }) {
 const session = await readAdminSession()
 // The env owner has no staff row, so there is no name to read. The local part
 // of the address is the closest thing to one until a person is added.
 const fromEmail = session?.email.split("@")[0]?.trim()
 const user = {
 name: session?.name || (fromEmail ? fromEmail.charAt(0).toUpperCase() + fromEmail.slice(1) : "") || "Admin",
 email: session?.email ?? "",
 avatar: session?.email ?? "",
 roleId: session?.roleId ?? "staff",
 permissions: session?.permissions ?? [],
 }
 // The database may be down on a fresh checkout; the panel still renders in the default currency.
 const settings = await getStoreSettings().catch(() => null)
 const notices = session?.permissions.some((permission) => permission === "orders" || permission === "products")
 ? await loadPanelNotices(session.permissions, settings?.currency ?? "usd").catch(() => [])
 : []
 return (
 <AdminShell user={user} storeName={settings?.name.trim() || DEFAULT_SETTINGS.name} currency={settings?.currency} locale={settings?.locale} notices={notices} storefrontUrl={storefrontOrigin()}>
 {children}
 </AdminShell>
 )
}
