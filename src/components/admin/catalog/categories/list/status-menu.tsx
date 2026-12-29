"use client"

import type { SyntheticEvent } from "react"
import { ChevronDown } from "@/lib/admin/icons"
import { AdminIcon } from "@/components/admin/shared/admin-icon"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"
import { catalogCopy } from "@/features/catalog/copy"

const copy = catalogCopy.categories

const dots = {
  active: "bg-[var(--color-lime-600)]",
  passive: "bg-[var(--palette-neutral-400)]",
} as const

/**
 * Storefront visibility cell. A category only reads "Active" when it is
 * switched on and has published products underneath; the menu flips the
 * switch, never the computed visibility.
 */
export function CategoryStatusMenu({
  isActive,
  visible,
  disabled,
  onSetActive,
}: {
  isActive: boolean
  visible: boolean
  disabled?: boolean
  onSetActive: (next: boolean) => void
}) {
  const stop = (event: SyntheticEvent) => event.stopPropagation()
  const title = !isActive ? copy.statusTitleOff : visible ? copy.statusTitleOn : copy.statusTitleEmpty
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        data-skip-row-expand
        disabled={disabled}
        aria-label={copy.statusLabel}
        title={title}
        onClick={stop}
        className="inline-flex h-8 max-w-full min-w-0 items-center justify-between gap-1 rounded-md border border-[var(--card-border)] bg-[var(--admin-status-chip-bg,var(--card-bg-outer))] px-2 text-[13px] font-normal text-foreground shadow-none hover:bg-[var(--admin-status-chip-bg-hover,var(--card-bg-inner))] disabled:pointer-events-none disabled:opacity-50"
      >
        <span className="flex min-w-0 items-center gap-1.5">
          <span aria-hidden className={cn("size-1.5 shrink-0 rounded-full", visible ? dots.active : dots.passive)} />
          <span className="truncate">{visible ? copy.storeVisible : copy.storeHidden}</span>
        </span>
        <AdminIcon icon={ChevronDown} size="xs" className="shrink-0 text-muted-foreground" aria-hidden />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" sideOffset={6} className="w-36 min-w-36 p-1" onClick={stop}>
        <DropdownMenuItem className="gap-2 text-[13px]" onClick={() => onSetActive(true)}>
          <span aria-hidden className={cn("size-1.5 shrink-0 rounded-full", dots.active)} />
          {copy.storeVisible}
        </DropdownMenuItem>
        <DropdownMenuItem className="gap-2 text-[13px]" onClick={() => onSetActive(false)}>
          <span aria-hidden className={cn("size-1.5 shrink-0 rounded-full", dots.passive)} />
          {copy.storeHidden}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
