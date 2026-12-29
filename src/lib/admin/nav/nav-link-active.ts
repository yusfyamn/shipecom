import { isAdminPathActive } from "@/config/admin-routes"

export function isAdminNavLinkActive(
  pathname: string,
  href: string,
  exactMatch?: boolean,
): boolean {
  return isAdminPathActive(pathname, href, exactMatch ? { exact: true } : undefined)
}
