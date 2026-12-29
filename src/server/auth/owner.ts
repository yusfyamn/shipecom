import { ensureBuiltinRoles } from "@/server/db/roles-store"
import { eq } from "drizzle-orm"
import { getDb } from "@/server/db/drizzle"
import { newId } from "@/server/db/ids"
import { staff } from "@/server/db/schema"
import { countWithRole } from "@/server/db/staff-store"
import { hashPassword } from "./password"

export async function demoOwnerEnabled(): Promise<boolean> {
 return process.env.LOCAL_DEMO === "true" && (await countWithRole("owner")) === 0
}

export async function createFirstOwner(address: string, password: string) {
 const email = address.trim().toLowerCase()
 if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length < 15 || !password.trim()) {
 throw new Error("Provide a valid email and a password of at least 15 characters.")
 }
 const passwordHash = await hashPassword(password)
 await ensureBuiltinRoles()
 await getDb().transaction(async tx => {
 await tx.execute("LOCK TABLE staff IN SHARE ROW EXCLUSIVE MODE")
 const [existing] = await tx.select({ id: staff.id }).from(staff).where(eq(staff.roleId, "owner")).limit(1)
 if (existing) throw new Error("An owner already exists.")
 const now = new Date().toISOString()
 await tx.insert(staff).values({ id: newId("staff"), email, name: "Owner", roleId: "owner",
 passwordHash, createdAt: now, updatedAt: now })
 })
}
