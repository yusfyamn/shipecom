/** Store calendar date (UTC+3), YYYY-MM-DD. */
export function todayStoreDate(): string {
  const STORE_OFFSET_MS = 3 * 60 * 60 * 1000
  return new Date(Date.now() + STORE_OFFSET_MS).toISOString().slice(0, 10)
}
