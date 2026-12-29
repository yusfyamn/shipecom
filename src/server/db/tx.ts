import { getDb } from "./drizzle"

/** A Drizzle handle that may be the pool or an open transaction. `transaction` is
 * included so a caller can hand an open transaction down and a callee can nest
 * its own write inside it; Drizzle runs a nested transaction as a savepoint. */
export type DbTx = Pick<ReturnType<typeof getDb>, "insert" | "update" | "delete" | "select" | "transaction">
