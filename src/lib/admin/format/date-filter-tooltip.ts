import { formatAdminDate } from "@/lib/admin/format/locale"

export function dateFilterTooltipLabel(dateFrom: string, dateTo: string): string {
  if (!dateFrom && !dateTo) return "Date filter"
  const from = dateFrom ? formatAdminDate(dateFrom) : "…"
  const to = dateTo ? formatAdminDate(dateTo) : "…"
  return `${from} – ${to}`
}
