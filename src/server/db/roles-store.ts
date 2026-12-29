import { eq, sql } from "drizzle-orm"
import { BUILTIN_ROLES, isPermission, type Permission } from "@/server/auth/permissions"
import { getDb } from "@/server/db/drizzle"
import { newId } from "@/server/db/ids"
import { roles, staff } from "@/server/db/schema"

export type RoleRecord = {
 id: string
 name: string
 permissions: Permission[]
 /** The owner role holds every permission and cannot be edited or removed. */
 builtin: boolean
}

function now(): string {
 return new Date().toISOString()
}

function rowOf(row: typeof roles.$inferSelect): RoleRecord {
 return {
 id: row.id,
 name: row.name,
 permissions: row.permissions.filter(isPermission),
 builtin: row.id === "owner",
 }
}

/**
 * Writes the two built-in roles when they are missing, so a fresh database and
 * one created before roles existed both have an owner and a staff role.
 */
export async function ensureBuiltinRoles(): Promise<void> {
 const db = getDb()
 const stamp = now()
 for (const role of BUILTIN_ROLES) {
 await db
 .insert(roles)
 .values({ id: role.id, name: role.name, permissions: role.permissions, createdAt: stamp, updatedAt: stamp })
 .onConflictDoNothing()
 }
}

export async function listRoles(): Promise<RoleRecord[]> {
 await ensureBuiltinRoles()
 const rows = await getDb().select().from(roles).orderBy(roles.createdAt)
 return rows.map(rowOf)
}

export async function findRoleById(id: string): Promise<RoleRecord | null> {
 const [row] = await getDb().select().from(roles).where(eq(roles.id, id)).limit(1)
 return row ? rowOf(row) : null
}

export async function insertRole(input: { name: string; permissions: Permission[] }): Promise<RoleRecord> {
 const stamp = now()
 const [row] = await getDb()
 .insert(roles)
 .values({ id: newId("role"), ...input, createdAt: stamp, updatedAt: stamp })
 .returning()
 return rowOf(row!)
}

export async function updateRole(id: string, patch: { name: string; permissions: Permission[] }): Promise<void> {
 await getDb().update(roles).set({ ...patch, updatedAt: now() }).where(eq(roles.id, id))
}

export async function deleteRole(id: string): Promise<void> {
 await getDb().delete(roles).where(eq(roles.id, id))
}

/** How many people hold a role. A role someone still holds cannot be removed. */
export async function countStaffWithRole(roleId: string): Promise<number> {
 const [row] = await getDb()
 .select({ value: sql<number>`count(*)::int` })
 .from(staff)
 .where(eq(staff.roleId, roleId))
 return row?.value ?? 0
}
