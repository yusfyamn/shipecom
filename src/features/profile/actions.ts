"use server"

import { revalidatePath } from "next/cache"
import { adminRoutes } from "@/config/admin-routes"
import { profileCopy as copy } from "@/features/profile/copy"
import { hashPassword, verifyPassword } from "@/server/auth/password"
import { requireAdmin } from "@/server/auth/permissions"
import { findStaffByEmail, findStaffById, updateStaff } from "@/server/db/staff-store"

export type ProfileResult = { ok: true } | { ok: false; error: string }

function clean(value: FormDataEntryValue | null): string {
 return typeof value === "string" ? value.trim() : ""
}

export async function updateProfileAction(formData: FormData): Promise<ProfileResult> {
 const session = await requireAdmin()
 if (session.id === "env") return { ok: false, error: copy.envNote }

 const name = clean(formData.get("name"))
 const email = clean(formData.get("email")).toLowerCase()
 if (!name || !email.includes("@")) return { ok: false, error: copy.invalid }

 const taken = await findStaffByEmail(email)
 if (taken && taken.id !== session.id) return { ok: false, error: copy.taken }

 await updateStaff(session.id, { name, email })
 revalidatePath(adminRoutes.profile)
 return { ok: true }
}

export async function changePasswordAction(formData: FormData): Promise<ProfileResult> {
 const session = await requireAdmin()
 const member = await findStaffById(session.id)
 if (!member) return { ok: false, error: copy.envNote }

 const current = clean(formData.get("current"))
 const next = clean(formData.get("next"))
 if (next.length < 8) return { ok: false, error: copy.shortPassword }
 if (!(await verifyPassword(current, member.passwordHash))) return { ok: false, error: copy.wrongPassword }

 await updateStaff(session.id, { passwordHash: await hashPassword(next) })
 return { ok: true }
}
