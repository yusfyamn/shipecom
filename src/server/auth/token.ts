import { createHash, randomBytes } from "node:crypto"

/**
 * Storefront session tokens. The cookie carries the raw token; the database
 * stores only its hash, so a leaked `customer_sessions` row cannot be replayed
 * as a login. Lookup hashes with sha256, which is enough for a random token —
 * scrypt is for passwords, where the input is guessable.
 */

export function newSessionToken(): string {
 return randomBytes(32).toString("base64url")
}

export function hashSessionToken(token: string): string {
 return createHash("sha256").update(token).digest("base64url")
}
