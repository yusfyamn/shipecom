import type { NavIconId } from "./nav-icon-ids"
import type { AdminIconComponent } from "./types"
import { lucideNavIcons } from "./sets/lucide-nav"

export function getNavIcon(id: NavIconId): AdminIconComponent {
  const icon = lucideNavIcons[id]
  if (!icon) {
    throw new Error(`[admin icons] Missing nav icon: ${id}`)
  }
  return icon
}
