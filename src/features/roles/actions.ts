"use server"

import { revalidatePath } from "next/cache"
import { adminRoutes } from "@/config/admin-routes"
import { rolesCopy as copy } from "@/features/roles/copy"
import { isPermission, requireOwner, type Permission } from "@/server/auth/permissions"
import { countStaffWithRole, deleteRole, findRoleById, insertRole, listRoles, updateRole } from "@/server/db/roles-store"

export type RoleActionResult = { ok: true } | { ok: false; error: string }

function clean(value: FormDataEntryValue | null): string {
 return typeof value === "string" ? value.trim() : ""
}

function permissionsOf(formData: FormData): Permission[] {
 return formData.getAll("permissions").flatMap((value) => (typeof value === "string" && isPermission(value) ? [value] : []))
}

function nameTaken(roles: { id: string; name: string }[], name: string, exceptId?: string): boolean {
 const needle = name.toLowerCase()
 return roles.some((role) => role.id !== exceptId && role.name.trim().toLowerCase() === needle)
}

export async function addRoleAction(formData: FormData): Promise<RoleActionResult> {
 await requireOwner()
 const name = clean(formData.get("name"))
 if (!name) return { ok: false, error: copy.invalid }
 if (nameTaken(await listRoles(), name)) return { ok: false, error: copy.taken }

 await insertRole({ name, permissions: permissionsOf(formData) })
 revalidatePath(adminRoutes.roles)
 return { ok: true }
}

export async function updateRoleAction(id: string, formData: FormData): Promise<RoleActionResult> {
 await requireOwner()
 const role = await findRoleById(id)
 // The owner role holds every permission by definition, so it is never edited.
 if (!role || role.builtin) return { ok: false, error: copy.builtinNote }
 const name = clean(formData.get("name"))
 if (!name) return { ok: false, error: copy.invalid }
 if (nameTaken(await listRoles(), name, id)) return { ok: false, error: copy.taken }

 await updateRole(id, { name, permissions: permissionsOf(formData) })
 revalidatePath(adminRoutes.roles)
 return { ok: true }
}

export async function removeRoleAction(id: string): Promise<RoleActionResult> {
 await requireOwner()
 const role = await findRoleById(id)
 if (!role || role.builtin) return { ok: false, error: copy.builtinNote }
 // Removing a role someone still holds would leave them with nothing to sign in as.
 if ((await countStaffWithRole(id)) > 0) return { ok: false, error: copy.inUse }

 await deleteRole(id)
 revalidatePath(adminRoutes.roles)
 return { ok: true }
}
