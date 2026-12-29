import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto"
import { promisify } from "node:util"

const scrypt = promisify(scryptCallback)

/** `scrypt.<salt>.<hash>`, both salt and hash base64url. Dots, not `$`: Next expands `$` in `.env`. */
export async function verifyPassword(password: string, stored: string): Promise<boolean> {
  const [scheme, salt, hash] = stored.split(".")
  if (scheme !== "scrypt" || !salt || !hash) return false
  const derived = (await scrypt(password, salt, 32)) as Buffer
  const given = Buffer.from(hash, "base64url")
  if (derived.length !== given.length) return false
  return timingSafeEqual(derived, given)
}

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString("base64url")
  const derived = (await scrypt(password, salt, 32)) as Buffer
  return `scrypt.${salt}.${derived.toString("base64url")}`
}
