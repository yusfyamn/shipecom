"use client";

import { getLocalTimeZone } from "@internationalized/date";
import { useTemplateCopy } from "@/components/foundations/template-copy/template-copy";
import { DateChipInput } from "@/components/base/date-picker/shared";
import type { DateRangeValue } from "@/components/base/date-picker/date-range-picker";

function daysInRange(value: DateRangeValue) {
  const tz = getLocalTimeZone();
  const ms = value.end.toDate(tz).getTime() - value.start.toDate(tz).getTime();
  return Math.round(ms / 86_400_000) + 1;
}

export function DateRangePickerFooter({
  value,
  onChange,
  onCancel,
  onApply,
  onClear,
  showClear,
}: {
  value: DateRangeValue | null;
  onChange: (value: DateRangeValue) => void;
  onCancel: () => void;
  onApply: () => void;
  onClear: () => void;
  showClear: boolean;
}) {
  const localize = useTemplateCopy();
  return localize(
 <div className="date-picker-range-footer mt-2.5 flex min-h-9 shrink-0 items-center justify-between ps-1">
 <div className="date-picker-range-footer-meta flex min-h-9 items-center gap-2.5">
        {value ? (
          <div className="flex items-center gap-2.5">
            <div className="flex items-center gap-[5px]">
              <DateChipInput
                className="date-picker-footer-date-chip !w-[5.625rem] !max-w-[5.625rem] !min-w-[5.625rem] !px-0"
                date={value.start}
                label="Start date"
                onCommit={(start) =>
                  onChange({ start, end: start.compare(value.end) > 0 ? start : value.end })
                }
              />
              <span className="text-body-medium text-text-secondary">-</span>
              <DateChipInput
                className="date-picker-footer-date-chip !w-[5.625rem] !max-w-[5.625rem] !min-w-[5.625rem] !px-0"
                date={value.end}
                label="End date"
                onCommit={(end) =>
                  onChange({ start: end.compare(value.start) < 0 ? end : value.start, end })
                }
              />
            </div>
            <span className="rounded-xl bg-background-tertiary-default px-2 text-body-medium text-text-secondary">
              {`${daysInRange(value)} day${daysInRange(value) === 1 ? "" : "s"} selected`}
            </span>
          </div>
        ) : null}
      </div>
      <div className="date-picker-range-footer-actions flex min-h-9 items-center gap-1.5 pe-2">
        {showClear ? (
          <button
            type="button"
            className="date-picker-range-footer-clear admin-btn-secondary admin-btn-secondary--sm"
            onClick={onClear}
          >
            Clear
          </button>
        ) : null}
        <button
          type="button"
          className="date-picker-range-footer-cancel admin-btn-secondary admin-btn-secondary--sm"
          onClick={onCancel}
        >
          Cancel
        </button>
        <button
          type="button"
          className="date-picker-range-footer-apply admin-btn-primary admin-btn-primary--sm"
          onClick={onApply}
          disabled={!value}
        >
          Apply
        </button>
      </div>
    </div>,
  );
}
