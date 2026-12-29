import type { CalendarDate } from "@internationalized/date"
import { parseDate } from "@internationalized/date"
import type { DateRangeValue } from "@/components/base/date-picker/date-range-picker"

function isoDatePart(iso: string): string {
  if (!iso) return ""
  return iso.slice(0, 10)
}

export function isoToDateRangeValue(from: string, to: string): DateRangeValue | null {
  const fromPart = isoDatePart(from)
  const toPart = isoDatePart(to)
  if (!fromPart || !toPart || fromPart > toPart) return null
  try {
    return { start: parseDate(fromPart), end: parseDate(toPart) }
  } catch {
    return null
  }
}

export function dateRangeValueToIso(value: DateRangeValue | null): { from: string; to: string } {
  if (!value) return { from: "", to: "" }
  const fmt = (d: CalendarDate) =>
    `${d.year}-${String(d.month).padStart(2, "0")}-${String(d.day).padStart(2, "0")}`
  const from = fmt(value.start)
  const to = fmt(value.end)
  return {
    from: new Date(`${from}T00:00:00.000Z`).toISOString(),
    to: new Date(`${to}T00:00:00.000Z`).toISOString(),
  }
}
