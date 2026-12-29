"use client"

import { ChevronDown, ChevronUp, ChevronsUpDown } from "@/lib/admin/icons"
import { AdminIcon } from "@/components/admin/shared/admin-icon"
import { orderCopy as copy } from "@/features/orders/copy"
import type { AdminOrdersSortField } from "@/features/orders/sort"
import { cn } from "@/lib/utils"

type Props = {
  label: string
  field: AdminOrdersSortField
  sortBy: AdminOrdersSortField
  sortDir: "asc" | "desc"
  onSort: (field: AdminOrdersSortField) => void
  className?: string
}

export function OrdersSortButton({ label, field, sortBy, sortDir, onSort, className }: Props) {
  const showActiveSort = sortBy === field
  const SortIcon = showActiveSort ? (sortDir === "asc" ? ChevronUp : ChevronDown) : ChevronsUpDown

  return (
 <button
 type="button"
 onClick={() => onSort(field)}
      className={cn(
 "inline-flex max-w-full items-center gap-1 rounded-md py-0.5 text-left leading-5 text-muted-foreground outline-none transition-colors",
 "hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-0",
 showActiveSort && "font-semibold text-foreground",
        className,
      )}
 aria-label={copy.sortLabel(label, showActiveSort ? sortDir : null)}
    >
      <span className="truncate">{label}</span>
      <AdminIcon
        icon={SortIcon}
        size="sm"
        className={cn("shrink-0", showActiveSort ? "text-(--palette-brand-600)" : "opacity-45")}
        strokeWidth={showActiveSort ? 2 : 1.75}
      />
    </button>
  )
}
