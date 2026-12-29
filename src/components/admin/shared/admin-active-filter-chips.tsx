"use client"

import { X } from "@/lib/admin/icons"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

export interface AdminFilterChip {
  key: string
  label: string
}

interface AdminActiveFilterChipsProps {
  chips: AdminFilterChip[]
  onRemove: (key: string) => void
  onClearAll?: () => void
  clearLabel?: string
  className?: string
}

/** Active filter badge'leri + Clear link */
export function AdminActiveFilterChips({
  chips,
  onRemove,
  onClearAll,
  clearLabel = "Clear",
  className,
}: AdminActiveFilterChipsProps) {
  if (chips.length === 0) return null

  return (
    <div className={cn("flex flex-wrap gap-2", className)}>
      {chips.map((chip) => (
        <Badge key={chip.key} variant="secondary" className="gap-1.5 rounded-md text-caption-1-regular">
          {chip.label}
          <button
            type="button"
            onClick={() => onRemove(chip.key)}
            className="rounded-full p-0.5 transition-colors hover:bg-muted"
            aria-label={`${chip.label} filter`}
          >
            <X className="h-3 w-3" />
          </button>
        </Badge>
      ))}
      {onClearAll ? (
        <button
          type="button"
          className="text-caption-1-regular text-muted-foreground transition-colors hover:text-foreground"
          onClick={onClearAll}
        >
          {clearLabel}
        </button>
      ) : null}
    </div>
  )
}
