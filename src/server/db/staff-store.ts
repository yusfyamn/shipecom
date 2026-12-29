import { asc, count, eq, ilike, or, sql } from "drizzle-orm"
import { getDb } from "@/server/db/drizzle"
import { newId } from "@/server/db/ids"
import { staff } from "@/server/db/schema"

export type StaffMember = {
 id: string
 email: string
 name: string
 roleId: string
 passwordHash: string
 createdAt: string
}

function now(): string {
 return new Date().toISOString()
}

function rowOf(row: typeof staff.$inferSelect): StaffMember {
 return {
 id: row.id,
 email: row.email,
 name: row.name,
 roleId: row.roleId,
 passwordHash: row.passwordHash,
 createdAt: row.createdAt,
 }
}

export async function findStaffById(id: string): Promise<StaffMember | null> {
 const [row] = await getDb().select().from(staff).where(eq(staff.id, id)).limit(1)
 return row ? rowOf(row) : null
}

export async function findStaffByEmail(email: string): Promise<StaffMember | null> {
 const [row] = await getDb()
 .select()
 .from(staff)
 .where(eq(sql`lower(${staff.email})`, email.trim().toLowerCase()))
 .limit(1)
 return row ? rowOf(row) : null
}

export type StaffPage = {
 rows: Omit<StaffMember, "passwordHash">[]
 total: number
}

/** One page of people, matched by name or email. The password hash never leaves the store. */
export async function listStaffPage(query: { q: string; page: number; pageSize: number }): Promise<StaffPage> {
 const needle = query.q.trim()
 const where = needle ? or(ilike(staff.name, `%${needle}%`), ilike(staff.email, `%${needle}%`)) : undefined
 const db = getDb()
 const [rows, [total]] = await Promise.all([
 db
 .select()
 .from(staff)
 .where(where)
 .orderBy(asc(staff.createdAt))
 .limit(query.pageSize)
 .offset((query.page - 1) * query.pageSize),
 db.select({ value: count() }).from(staff).where(where),
 ])
 return {
 rows: rows.map((row) => {
 const { passwordHash, ...member } = rowOf(row)
 void passwordHash
 return member
 }),
 total: total?.value ?? 0,
 }
}

export async function countWithRole(roleId: string): Promise<number> {
 const [row] = await getDb()
 .select({ value: sql<number>`count(*)::int` })
 .from(staff)
 .where(eq(staff.roleId, roleId))
 return row?.value ?? 0
}

export async function insertStaff(input: {
 email: string
 name: string
 passwordHash: string
 roleId: string
}): Promise<StaffMember> {
 const stamp = now()
 const [row] = await getDb()
 .insert(staff)
 .values({ id: newId("staff"), ...input, createdAt: stamp, updatedAt: stamp })
 .returning()
 return rowOf(row!)
}

export async function updateStaff(
 id: string,
 patch: Partial<Pick<StaffMember, "email" | "name" | "roleId" | "passwordHash">>,
): Promise<void> {
 await getDb().update(staff).set({ ...patch, updatedAt: now() }).where(eq(staff.id, id))
}

export async function deleteStaff(id: string): Promise<void> {
 await getDb().delete(staff).where(eq(staff.id, id))
}
