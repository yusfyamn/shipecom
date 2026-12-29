import { requireOwner } from "@/server/auth/permissions"
import { listRoles, type RoleRecord } from "@/server/db/roles-store"
import { countWithRole, listStaffPage } from "@/server/db/staff-store"
import { ROLES_PAGE_SIZE, type RolesFilters } from "@/features/roles/filters"

export type RolesPageData = {
 currentId: string
 roles: (RoleRecord & { people: number })[]
 rows: { id: string; email: string; name: string; roleId: string; createdAt: string }[]
 total: number
}

/** The roles, and one page of the people who sign in with them. */
export async function loadRoles(filters: RolesFilters): Promise<RolesPageData> {
 const session = await requireOwner()
 const [{ rows, total }, roles] = await Promise.all([
 listStaffPage({ ...filters, pageSize: ROLES_PAGE_SIZE }),
 listRoles(),
 ])
 const people = await Promise.all(roles.map((role) => countWithRole(role.id)))
 return {
 currentId: session.id,
 roles: roles.map((role, index) => ({ ...role, people: people[index] ?? 0 })),
 rows,
 total,
 }
}
