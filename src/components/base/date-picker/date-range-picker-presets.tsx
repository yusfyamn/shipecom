"use client";

import { useMemo } from "react";
import { useLocale } from "react-aria-components";
import {
  endOfMonth,
  endOfYear,
  getLocalTimeZone,
  isSameDay,
  startOfMonth,
  startOfYear,
  today,
} from "@internationalized/date";
import { useTemplateCopy } from "@/components/foundations/template-copy/template-copy";
import { cn } from "@/lib/utils";
import type { DateRangeValue } from "@/components/base/date-picker/date-range-picker";

function useQuickSelectPresets() {
  const { locale } = useLocale();
    return useMemo(() => {
    const now = today(getLocalTimeZone());
    const lastMonth = now.subtract({ months: 1 });
    const lastYear = now.subtract({ years: 1 });
    return [
      { label: "Today", range: { start: now, end: now } },
      {
        label: "Yesterday",
        range: { start: now.subtract({ days: 1 }), end: now.subtract({ days: 1 }) },
      },
      {
        label: "Last week",
        range: { start: now.subtract({ days: 6 }), end: now },
      },
      {
        label: "This month",
        range: { start: startOfMonth(now), end: endOfMonth(now) },
      },
      {
        label: "Last month",
        range: { start: startOfMonth(lastMonth), end: endOfMonth(lastMonth) },
      },
      {
        label: "This year",
        range: { start: startOfYear(now), end: endOfYear(now) },
      },
      {
        label: "Last year",
        range: { start: startOfYear(lastYear), end: endOfYear(lastYear) },
      },
      {
        label: "All time",
        range: { start: now.subtract({ years: 10 }), end: now },
      },
    ];
  // today() reads the clock, so the ranges must be recomputed whenever the picker re-renders.
 // eslint-disable-next-line react-hooks/exhaustive-deps
 }, [locale]);
}

function isPresetActive(value: DateRangeValue | null, range: DateRangeValue) {
  return !!value && isSameDay(value.start, range.start) && isSameDay(value.end, range.end);
}

export function DateRangeQuickSelect({
  value,
  onSelect,
}: {
  value: DateRangeValue | null;
  onSelect: (range: DateRangeValue) => void;
}) {
  const localize = useTemplateCopy();
  const presets = useQuickSelectPresets();

  return localize(
    <div className="flex w-[7.25rem] shrink-0 flex-col gap-0.5">
      {presets.map((preset) => (
        <button
          key={preset.label}
          type="button"
          onClick={() => onSelect(preset.range)}
          className={cn(
            "admin-date-range-quick-item block w-full rounded-md px-2 py-1.5 text-start text-xs leading-snug font-medium text-text-secondary",
            isPresetActive(value, preset.range) &&
              "admin-date-range-quick-item--active text-neutral-950 dark:text-neutral-50",
          )}
        >
          {preset.label}
        </button>
      ))}
    </div>,
  );
}
