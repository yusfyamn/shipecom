"use client";

import { useRef, useState } from "react";
import {
  Button as AriaButton,
  Dialog,
  DialogTrigger,
  Popover,
  RangeCalendar,
  useLocale,
} from "react-aria-components";
import { CalendarDate, type DateValue } from "@internationalized/date";
import { Calendar as CalendarIcon } from "lucide-react";
import { DateRangePickerFooter } from "@/components/base/date-picker/date-range-picker-footer";
import { DateRangeQuickSelect } from "@/components/base/date-picker/date-range-picker-presets";
import {
  MonthAdmin,
  formatTriggerDate,
  popoverClassName,
  triggerButtonClassName,
} from "@/components/base/date-picker/shared";
import { cn } from "@/lib/utils";
import { useDismissOnOutsidePress, useTriggerToggle } from "@/hooks/use-dismiss-on-outside-press";

/**
 * Figma: Calendar (node 3871:5738) — dual-month range picker.
 * Shared chrome lives in `./shared`; presets/footer in sibling modules.
 */

export interface DateRangeValue {
  start: CalendarDate;
  end: CalendarDate;
}

export interface DateRangePickerProps {
  value?: DateRangeValue | null;
  defaultValue?: DateRangeValue | null;
  onChange?: (value: DateRangeValue | null) => void;
  isDisabled?: boolean;
  className?: string;
  popoverClassName?: string;
  "aria-label"?: string;
  placeholder?: string;
  maxValue?: DateValue;
  clearable?: boolean;
}

export function DateRangePicker({
  value,
  defaultValue = null,
  onChange,
  isDisabled,
  className,
  popoverClassName: calendarClassName,
  "aria-label": ariaLabel = "Date range",
  placeholder = "Select date range",
  maxValue,
  clearable = false,
}: DateRangePickerProps) {
  const { locale } = useLocale();
  const [committedValue, setCommittedValue] = useState<DateRangeValue | null>(value ?? defaultValue);
  const [pendingValue, setPendingValue] = useState<DateRangeValue | null>(committedValue);
  const [isOpen, setIsOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);

  const commit = (next: DateRangeValue | null) => {
    setCommittedValue(next);
    onChange?.(next);
  };

 // A controlled value arrives from the parent; mirror it without an effect.
 const [seenValue, setSeenValue] = useState(value);
 if (value !== undefined && seenValue !== value) {
 setSeenValue(value);
 setCommittedValue(value);
 }

  const allowOpenChange = useTriggerToggle(isOpen, triggerRef);
  useDismissOnOutsidePress(isOpen, () => setIsOpen(false), [triggerRef, popoverRef]);

  return (
    <DialogTrigger
      isOpen={isOpen}
      onOpenChange={(open) => {
        if (!allowOpenChange(open)) return;
        if (open) setPendingValue(committedValue);
        setIsOpen(open);
      }}
    >
      <AriaButton
        key="trigger"
        ref={triggerRef}
        isDisabled={isDisabled}
        className={cn(
          !(className?.includes("admin-tab") ?? false) && triggerButtonClassName,
          className,
        )}
      >
        <CalendarIcon className="size-5 shrink-0 text-foreground-icon-primary" aria-hidden strokeWidth={1.75} />
        <span className="flex items-center justify-center whitespace-nowrap px-1 text-body-medium text-text-primary">
          {committedValue
            ? `${formatTriggerDate(committedValue.start, locale)} - ${formatTriggerDate(committedValue.end, locale)}`
            : placeholder}
        </span>
      </AriaButton>
      <Popover
        key="popover"
        ref={popoverRef}
        offset={4}
        placement="bottom end"
        isNonModal
        className={cn(popoverClassName, calendarClassName)}
      >
        <Dialog aria-label={ariaLabel} className="outline-none">
          {({ close }) => (
            <RangeCalendar
              aria-label={ariaLabel}
              visibleDuration={{ months: 2 }}
              value={pendingValue}
              onChange={setPendingValue}
              maxValue={maxValue}
            >
 <div className="flex gap-1.5">
 <div className="date-picker-quick-select-wrap border-e border-black/6 pt-2 ps-2 pe-1">
 <DateRangeQuickSelect value={pendingValue} onSelect={(range) => setPendingValue(range)} />
 </div>
 <div className="date-picker-calendar-wrap flex flex-col pt-2 pe-2 pb-2.5">
 <div className="date-picker-months-row flex gap-1">
                    <MonthAdmin offset={0} showPrev />
                    <MonthAdmin offset={1} showNext />
                  </div>
                  <DateRangePickerFooter
                    value={pendingValue}
                    onChange={setPendingValue}
                    showClear={clearable && committedValue != null}
                    onClear={() => {
                      commit(null);
                      setPendingValue(null);
                      close();
                    }}
                    onCancel={() => {
                      setPendingValue(committedValue);
                      close();
                    }}
                    onApply={() => {
                      commit(pendingValue);
                      close();
                    }}
                  />
                </div>
              </div>
            </RangeCalendar>
          )}
        </Dialog>
      </Popover>
    </DialogTrigger>
  );
}
