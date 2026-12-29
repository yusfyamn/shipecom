"use server"

import { cookies } from "next/headers"
import { redirect } from "next/navigation"
import { adminRoutes } from "@/config/admin-routes"
import { demoOwnerEnabled } from "@/server/auth/owner"
import { verifyPassword } from "@/server/auth/password"
import { BUILTIN_ADMIN, adminEmail, adminSessionCookie, createSessionToken } from "@/server/auth/session"
import { findStaffByEmail } from "@/server/db/staff-store"

const WRONG = "Email or password is wrong."

/** Drops a session whose person no longer exists, so the panel stops rejecting it. */
export async function clearSessionAction(): Promise<void> {
 const jar = await cookies()
 jar.delete(adminSessionCookie.name)
}

export async function loginAction(
 _state: { error: string } | null,
 formData: FormData,
): Promise<{ error: string }> {
 const email = String(formData.get("email") ?? "").trim().toLowerCase()
 const password = String(formData.get("password") ?? "")
 if (!email || !password) return { error: WRONG }

 const member = await findStaffByEmail(email)
 const demo = !member && email === adminEmail() && await demoOwnerEnabled()
 const hash = member?.passwordHash ?? (demo ? BUILTIN_ADMIN.passwordHash : null)
 if (!hash || !(await verifyPassword(password, hash))) return { error: WRONG }

 const jar = await cookies()
 jar.set(adminSessionCookie.name, createSessionToken(member?.id ?? "env"), adminSessionCookie.options)
 redirect(adminRoutes.orders)
}
