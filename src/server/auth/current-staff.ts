import { permissionsFor } from "@/server/auth/permission-catalog"
import type { AdminSession } from "@/server/auth/session"
import { findRoleById } from "@/server/db/roles-store"
import { findStaffById } from "@/server/db/staff-store"

/**
 * The staff row behind a session. Kept out of `session.ts` because that file
 * is imported by the login action, and importing the database there pulls the
 * whole server graph in before it is ready.
 */
/** The session a staff id belongs to, or null when the person was removed. */
export async function staffForSession(session: AdminSession): Promise<AdminSession | null> {
 if (session.id === "env") return null
 const member = await findStaffById(session.id)
 if (!member) return null
 // A role deleted out from under someone falls back to the built-in staff set,
 // which is the least they could already do.
 const role = await findRoleById(member.roleId)
 const permissions = permissionsFor(member.roleId, role?.permissions ?? [])
 return { id: member.id, email: member.email, roleId: member.roleId, permissions, name: member.name }
}
