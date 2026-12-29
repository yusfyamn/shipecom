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
import { campaignStateLabel, type CampaignState } from "@/components/admin/catalog/campaigns/list/status"

const copy = catalogCopy.campaigns

const dots = {
 active: "bg-[var(--color-lime-600)]",
 scheduled: "bg-[var(--color-blue-500)]",
 expired: "bg-[var(--palette-neutral-400)]",
 disabled: "bg-[var(--palette-neutral-400)]",
} as const

/** The stored switch is only on or off. Dates decide scheduled and expired. */
export function CampaignStatusMenu({
 state,
 disabled,
 onSetStatus,
}: {
 state: CampaignState
 disabled?: boolean
 onSetStatus: (next: "active" | "disabled") => void
}) {
 const stop = (event: SyntheticEvent) => event.stopPropagation()
 return (
 <DropdownMenu>
 <DropdownMenuTrigger
 data-skip-row-expand
 disabled={disabled}
 aria-label={copy.statusLabel}
 onClick={stop}
 className="inline-flex h-7 max-w-full min-w-0 items-center justify-between gap-1 rounded-md border border-[var(--card-border)] bg-[var(--admin-status-chip-bg,var(--card-bg-outer))] px-2 text-[13px] font-normal text-foreground shadow-none hover:bg-[var(--admin-status-chip-bg-hover,var(--card-bg-inner))] disabled:pointer-events-none disabled:opacity-50"
 >
 <span className="flex min-w-0 items-center gap-1.5">
 <span aria-hidden className={cn("size-1.5 shrink-0 rounded-full", dots[state])} />
 <span className="truncate">{campaignStateLabel(state)}</span>
 </span>
 <AdminIcon icon={ChevronDown} size="xs" className="shrink-0 text-muted-foreground" aria-hidden />
 </DropdownMenuTrigger>
 <DropdownMenuContent align="start" sideOffset={6} className="w-36 min-w-36 p-1" onClick={stop}>
 <DropdownMenuItem className="gap-2 text-[13px]" onClick={() => onSetStatus("active")}>
 <span aria-hidden className={cn("size-1.5 shrink-0 rounded-full", dots.active)} />
 {copy.statusOn}
 </DropdownMenuItem>
 <DropdownMenuItem className="gap-2 text-[13px]" onClick={() => onSetStatus("disabled")}>
 <span aria-hidden className={cn("size-1.5 shrink-0 rounded-full", dots.disabled)} />
 {copy.statusOff}
 </DropdownMenuItem>
 </DropdownMenuContent>
 </DropdownMenu>
 )
}
