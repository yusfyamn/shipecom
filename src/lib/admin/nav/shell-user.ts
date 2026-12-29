import type { Permission } from "@/server/auth/permission-catalog"

export type AdminShellUser = {
 name: string
 email: string
 avatar: string
 /** The role this person holds. */
 roleId: string
 /** What that role grants. The nav and the page search hide the rest. */
 permissions: Permission[]
}
