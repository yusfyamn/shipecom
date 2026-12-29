import { formatAdminDate, formatAdminTime } from "@/lib/admin/format/locale"

const DAY_MS = 24 * 60 * 60 * 1000

/** Customer list “Registered” column: time if within 24h, else short date. */
export function formatCustomerRegisteredAt(value: string | Date): string {
  const then = new Date(value).getTime()
  if (!Number.isFinite(then)) return ""
  const diffMs = Math.max(0, Date.now() - then)
  if (diffMs < DAY_MS) {
    return formatAdminTime(value, { hour: "2-digit", minute: "2-digit" })
  }
  return formatAdminDate(value, {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  })
}

/** Relative time label for list rows. Accepts ISO string or Date. */
export function formatRelativeTime(value: string | Date): string {
  const then = new Date(value).getTime()
  if (!Number.isFinite(then)) return ""
  const diffSec = Math.max(0, Math.floor((Date.now() - then) / 1000))
  if (diffSec < 60) return "Just now"
  const diffMin = Math.floor(diffSec / 60)
  if (diffMin < 60) return `${diffMin} min ago`
  const diffHr = Math.floor(diffMin / 60)
  if (diffHr < 24) return `${diffHr} hr ago`
  const diffDay = Math.floor(diffHr / 24)
  if (diffDay < 30) return `${diffDay} days ago`
  return formatAdminDate(value)
}
