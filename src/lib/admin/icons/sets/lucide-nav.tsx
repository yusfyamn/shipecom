import {
 FolderTree,
 House,
 KeyRound,
 Layers,
 ListChecks,
 Megaphone,
 MessageSquare,
 Package,
 ReceiptText,
 Settings,
 ShoppingBag,
 Store,
 Tags,
 UserRound,
 Users,
 Wallet,
 type LucideIcon,
} from "lucide-react"
import { adaptLucideIcon } from "../adapt-external-icon"
import type { NavIconId } from "../nav-icon-ids"
import type { AdminIconComponent } from "../types"

const l = (Icon: LucideIcon) => adaptLucideIcon(Icon)

function mapIcons<T extends Record<NavIconId, AdminIconComponent>>(icons: T): T {
 return icons
}

/**
 * Sidebar mapping — per row purpose; the same icon does not repeat on adjacent rows.
 * Lucide drawing, stroke and caps fixed in adaptLucideIcon.
 */
export const lucideNavIcons = mapIcons({
 groupSales: l(ListChecks),
 groupMarketing: l(Megaphone),
 groupSystem: l(Settings),
 dashboard: l(House),
 orders: l(ReceiptText),
 abandonedCarts: l(ShoppingBag),
 paymentLogs: l(Wallet),
 members: l(Users),
 reviews: l(MessageSquare),
 products: l(Package),
 categories: l(FolderTree),
 collections: l(Layers),
 campaigns: l(Tags),
 storeSettings: l(Store),
 roles: l(KeyRound),
 profile: l(UserRound),
})
