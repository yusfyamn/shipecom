"use client"

import { useMemo } from "react"
import { I18nProvider } from "react-aria-components"
import { parseDate } from "@internationalized/date"
import {
  DateRangePicker,
  type DateRangeValue,
} from "@/components/base/date-picker/date-range-picker"
import { TemplateCopyProvider } from "@/components/foundations/template-copy/template-copy"
import { todayStoreDate } from "@/lib/admin/format/admin-date-presets"
import { dateRangeValueToIso, isoToDateRangeValue } from "@/lib/admin/format/date-range-iso"
import { getAdminLocale } from "@/config/store"
import { cn } from "@/lib/utils"

const DATE_RANGE_PICKER_COPY: Record<string, string> = {
  "Select date range": "Select date range",
  Cancel: "Cancel",
  Apply: "Apply",
  Clear: "Clear",
  Today: "Today",
  Yesterday: "Yesterday",
  "Last week": "Last 7 days",
  "This month": "This month",
  "Last month": "Last month",
  "This year": "This year",
  "Last year": "Last year",
  "All time": "All time",
  "Start date": "Start",
  "End date": "End",
  "Date range": "Date range",
}

function translateDateRangePickerCopy(text: string) {
  return DATE_RANGE_PICKER_COPY[text] ?? text
}

export type AdminDateRangePickerProps = {
  from: string
  to: string
  onRangeChange: (range: { from: string; to: string }) => void
  className?: string
  triggerClassName?: string
  iconOnlyWhenEmpty?: boolean
  isDisabled?: boolean
  placeholder?: string
  "aria-label"?: string
}

export function AdminDateRangePicker({
  from,
  to,
  onRangeChange,
  className,
  triggerClassName,
  iconOnlyWhenEmpty = false,
  isDisabled,
  placeholder = "Date",
  "aria-label": ariaLabel = "Date range",
}: AdminDateRangePickerProps) {
  const maxValue = useMemo(() => parseDate(todayStoreDate()), [])
  const value = useMemo(() => isoToDateRangeValue(from, to), [from, to])
  const showIconOnly = iconOnlyWhenEmpty && !from && !to

  return (
    <I18nProvider locale={getAdminLocale()}>
      <TemplateCopyProvider translate={translateDateRangePickerCopy}>
        <div
          className={cn(
            "flex min-w-0",
            triggerClassName ? "w-auto max-w-none" : "w-full max-w-full",
            className,
          )}
        >
          <DateRangePicker
            aria-label={ariaLabel}
            placeholder={placeholder}
            value={value}
            maxValue={maxValue}
            isDisabled={isDisabled}
            popoverClassName="admin-date-range-popover"
            className={cn(
              "admin-date-range-trigger justify-start",
              showIconOnly && "w-8 min-w-8 justify-center px-0 [&>span]:hidden",
              triggerClassName ?? "w-full min-w-0 max-w-full",
            )}
            clearable={Boolean(from && to)}
            onChange={(next: DateRangeValue | null) => {
              const iso = dateRangeValueToIso(next)
              onRangeChange(iso)
            }}
          />
        </div>
      </TemplateCopyProvider>
    </I18nProvider>
  )
}
