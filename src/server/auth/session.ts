import { createHmac, timingSafeEqual } from "node:crypto"
import { PERMISSIONS, permissionsFor, type Permission } from "./permission-catalog"
import { ADMIN_SESSION_COOKIE } from "./session-cookie"

const SESSION_TTL_SECONDS = 60 * 60 * 24 * 14

/**
 * Signs the admin session cookie. A known fallback is fine in development,
 * where nobody but the owner can reach the panel. In production a missing
 * secret would let anyone forge a session, so the process refuses to start.
 */
function secret(): string {
 const configured = process.env.ADMIN_SESSION_SECRET?.trim()
 if (configured) return configured
 if (process.env.NODE_ENV === "production") {
 throw new Error("ADMIN_SESSION_SECRET is required in production.")
 }
 return "shipecom-dev-session-secret"
}

function sign(payload: string): string {
  return createHmac("sha256", secret()).update(payload).digest("base64url")
}

export type AdminSession = {
 /** `env` is the built-in owner, the way in before any staff row exists. */
 id: string
 email: string
 /** The role this person holds. `owner` grants every permission. */
 roleId: string
 /** What the role grants, resolved on each read so an edit applies at once. */
 permissions: Permission[]
 /** Empty for the env owner, who has no staff row to read a name from. */
 name: string
}

// Enabled only by the local demo launchers.
export const BUILTIN_ADMIN = {
 email: "admin@shipecom.local",
 /** scrypt of "shipecom", the same scheme `hashPassword` writes. */
 passwordHash: "scrypt.I-uP8ENTvy1P4gUqythYMg.JPbrT7ILxwouELaQO5p-mE1DNQmFNpSGGQ-pDbQ4p8I",
} as const

export function adminEmail(): string {
 return BUILTIN_ADMIN.email
}

/**
 * True when the request carries a signed session cookie. The token names the
 * person and their role; it is checked against the staff table on each read,
 * so a removed person or a changed role takes effect without waiting for expiry.
 */
export async function readAdminSession(): Promise<AdminSession | null> {
 const { cookies } = await import("next/headers")
 const jar = await cookies()
 const token = jar.get(ADMIN_SESSION_COOKIE)?.value
 if (!token) return null
 const [body, signature] = token.split(".")
 if (!body || !signature) return null
 const expected = sign(body)
 const given = Buffer.from(signature)
 const want = Buffer.from(expected)
 if (given.length !== want.length || !timingSafeEqual(given, want)) return null
 const [id, issuedAt] = Buffer.from(body, "base64url").toString().split("|")
 const age = Date.now() - Number(issuedAt)
 if (!id || !Number.isFinite(age) || age < 0 || age > SESSION_TTL_SECONDS * 1000) return null

 if (id === adminEmail()) return null
 if (id === "env") {
 const { demoOwnerEnabled } = await import("./owner")
 if (!(await demoOwnerEnabled())) return null
 return { id, email: adminEmail(), roleId: "owner", permissions: [...PERMISSIONS], name: "" }
 }
 // The row is read by the caller. Importing the staff table here loops back
 // through the login action and the module comes out empty.
 const { staffForSession } = await import("./current-staff")
 return staffForSession({ id, email: "", roleId: "staff", permissions: permissionsFor("staff", []), name: "" })
}

export function createSessionToken(id: string): string {
 const body = Buffer.from(`${id}|${Date.now()}`).toString("base64url")
 return `${body}.${sign(body)}`
}

export const adminSessionCookie = {
  name: ADMIN_SESSION_COOKIE,
  options: {
    httpOnly: true,
    sameSite: "lax" as const,
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_TTL_SECONDS,
  },
}
