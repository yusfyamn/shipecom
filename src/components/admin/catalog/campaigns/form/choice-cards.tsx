"use client"

import { cn } from "@/lib/utils"

export type Choice = { value: string; label: string; hint?: string }

/** One choice per card. Cards wrap onto the next row, so adding a choice never squeezes the rest. */
export function ChoiceCards({
  name,
  label,
  value,
  choices,
  columns = 2,
  onChange,
}: {
  name: string
  label: string
  value: string
  choices: Choice[]
  /** Wide screens fit this many cards per row; the rest wrap below. */
  columns?: 2 | 3
  onChange: (value: string) => void
}) {
  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cn("grid grid-cols-1 gap-2", columns === 3 ? "sm:grid-cols-3" : "sm:grid-cols-2")}
    >
      {choices.map((choice) => {
        const selected = value === choice.value
        return (
          <label
            key={choice.value}
            className={cn(
              "flex cursor-pointer flex-col gap-0.5 rounded-lg border border-border bg-[var(--palette-neutral-0)] px-3 py-2.5",
              selected && "border-input shadow-[var(--buttons-neutral)]",
            )}
          >
            <input
              type="radio"
              name={name}
              className="sr-only"
              checked={selected}
              onChange={() => onChange(choice.value)}
            />
            <span className="text-caption-1-medium text-foreground">{choice.label}</span>
            {choice.hint ? <span className="text-caption-2-regular text-muted-foreground">{choice.hint}</span> : null}
          </label>
        )
      })}
    </div>
  )
}
