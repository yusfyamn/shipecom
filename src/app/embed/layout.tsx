import type { ReactNode } from "react"
import { AdminShell } from "@/components/admin/shared/admin-shell"
import { PERMISSIONS } from "@/server/auth/permission-catalog"
import { readAdminSession } from "@/server/auth/session"
import { DEFAULT_SETTINGS, getStoreSettings } from "@/server/db/store-settings"
import { storefrontOrigin } from "@/config/store"

export const dynamic = "force-dynamic"

/** Marketing site iframe: same shell as /dashboard, embeddable when MARKETING_EMBED=true. */
export default async function EmbedLayout({ children }: { children: ReactNode }) {
	const session = await readAdminSession()
	const fromEmail = session?.email.split("@")[0]?.trim()
	const user = {
		name:
			session?.name ||
			(fromEmail ? fromEmail.charAt(0).toUpperCase() + fromEmail.slice(1) : "") ||
			"Admin",
		email: session?.email ?? "admin@shipecom.local",
		avatar: session?.email ?? "",
		roleId: session?.roleId ?? "owner",
		permissions:
			session?.permissions ??
			(process.env.MARKETING_EMBED === "true" ? [...PERMISSIONS] : []),
	}
	const settings = await getStoreSettings().catch(() => null)
	return (
		<AdminShell user={user} storeName={settings?.name.trim() || DEFAULT_SETTINGS.name} currency={settings?.currency} locale={settings?.locale} storefrontUrl={storefrontOrigin()}>
			{children}
		</AdminShell>
	)
}
