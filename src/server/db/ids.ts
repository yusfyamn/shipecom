import { randomBytes } from "node:crypto"

/**
 * A row id that two requests in the same millisecond cannot share.
 * `Date.now()` alone collides when two checkouts land together; the random
 * tail is what makes the primary key safe. Display numbers are a Postgres
 * sequence and are not built here.
 */
export function newId(prefix: string): string {
 return `${prefix}_${Date.now().toString(36)}${randomBytes(4).toString("hex")}`
}
