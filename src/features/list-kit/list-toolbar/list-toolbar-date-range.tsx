"use client"

import { AdminDateRangePicker } from "@/components/admin/shared/admin-date-range-picker"
import { adminSurface } from "@/lib/admin/ui/surface-classes"
import { dateFilterTooltipLabel } from "@/lib/admin/format/date-filter-tooltip"
import { cn } from "@/lib/utils"

type Props = {
  dateFrom: string
  dateTo: string
  disabled?: boolean
  placeholder?: string
  onRangeChange: (range: { from: string; to: string }) => void
}

/** List toolbar — Date tab + range calendar (same chrome as Filter / Select). */
export function ListToolbarDateRange({
  dateFrom,
  dateTo,
  disabled,
  placeholder = "Date",
  onRangeChange,
}: Props) {
  const active = Boolean(dateFrom || dateTo)
  const ariaLabel = active ? dateFilterTooltipLabel(dateFrom, dateTo) : "Date range"

  return (
    <AdminDateRangePicker
      from={dateFrom}
      to={dateTo}
      isDisabled={disabled}
      placeholder={placeholder}
      aria-label={ariaLabel}
      className={adminSurface.pageDatePickerCompact}
      triggerClassName={cn(
        "admin-tab admin-tab--list-toolbar admin-date-range-trigger box-border inline-flex h-8 w-auto min-w-0 shrink-0 items-center justify-start gap-1.5 px-3 text-body-2-medium font-medium whitespace-nowrap",
        active && "admin-tab--active",
      )}
      onRangeChange={onRangeChange}
    />
  )
}
