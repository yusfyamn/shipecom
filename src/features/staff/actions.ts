"use server"

import { revalidatePath } from "next/cache"
import { adminRoutes } from "@/config/admin-routes"
import { rolesCopy as copy } from "@/features/roles/copy"
import { hashPassword } from "@/server/auth/password"
import { requireOwner } from "@/server/auth/permissions"
import { findRoleById } from "@/server/db/roles-store"
import { countWithRole, deleteStaff, findStaffByEmail, findStaffById, insertStaff, updateStaff } from "@/server/db/staff-store"

export type StaffActionResult = { ok: true } | { ok: false; error: string }

const MIN_PASSWORD = 8

function clean(value: FormDataEntryValue | null): string {
 return typeof value === "string" ? value.trim() : ""
}

export async function addStaffAction(formData: FormData): Promise<StaffActionResult> {
 await requireOwner()
 const email = clean(formData.get("email")).toLowerCase()
 const name = clean(formData.get("name"))
 const password = clean(formData.get("password"))
 const roleId = clean(formData.get("roleId"))

 if (!email.includes("@") || !name || password.length < MIN_PASSWORD) return { ok: false, error: copy.accountInvalid }
 if (!(await findRoleById(roleId))) return { ok: false, error: copy.invalid }
 if (await findStaffByEmail(email)) return { ok: false, error: copy.accountTaken }

 await insertStaff({ email, name, roleId, passwordHash: await hashPassword(password) })
 revalidatePath(adminRoutes.roles)
 return { ok: true }
}

export async function removeStaffAction(id: string): Promise<StaffActionResult> {
 const session = await requireOwner()
 const member = await findStaffById(id)
 if (!member || member.id === session.id) return { ok: false, error: copy.accountRemoved }
 // The last person who can manage staff is what keeps the store reachable.
 if (member.roleId === "owner" && (await countWithRole("owner")) <= 1) return { ok: false, error: copy.lastOwner }

 await deleteStaff(id)
 revalidatePath(adminRoutes.roles)
 return { ok: true }
}

export async function setStaffPasswordAction(id: string, formData: FormData): Promise<StaffActionResult> {
 await requireOwner()
 const member = await findStaffById(id)
 if (!member) return { ok: false, error: copy.accountRemoved }
 const password = clean(formData.get("password"))
 if (password.length < MIN_PASSWORD) return { ok: false, error: copy.shortPassword }

 await updateStaff(id, { passwordHash: await hashPassword(password) })
 return { ok: true }
}

export async function setStaffRoleAction(id: string, roleId: string): Promise<StaffActionResult> {
 await requireOwner()
 const member = await findStaffById(id)
 if (!member) return { ok: false, error: copy.accountRemoved }
 if (!(await findRoleById(roleId))) return { ok: false, error: copy.accountInvalid }
 if (member.roleId === "owner" && roleId !== "owner" && (await countWithRole("owner")) <= 1) {
 return { ok: false, error: copy.lastOwner }
 }
 await updateStaff(id, { roleId })
 revalidatePath(adminRoutes.roles)
 return { ok: true }
}
