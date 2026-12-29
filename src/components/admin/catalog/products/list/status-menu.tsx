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
import { StatusBadge } from "@/components/admin/catalog/status-badge"

const copy = catalogCopy.products
const labels = catalogCopy.status

const dots = {
 published: "bg-[var(--color-lime-600)]",
 draft: "bg-[var(--palette-neutral-400)]",
} as const

/** Status cell — inline publish/draft switch, matching the catalog row menu. */
export function ProductStatusMenu({
 status,
 archived,
 onPublish,
 onUnpublish,
}: {
 status: string
 archived: boolean
 onPublish: () => void
 onUnpublish: () => void
}) {
 if (archived) return <StatusBadge status="archived" />

 const stop = (event: SyntheticEvent) => event.stopPropagation()
 return (
 <DropdownMenu>
 <DropdownMenuTrigger
 data-skip-row-expand
 aria-label={copy.statusLabel}
 onClick={stop}
 className="inline-flex h-7 max-w-full min-w-0 items-center justify-between gap-1 rounded-md border border-[var(--card-border)] bg-[var(--admin-status-chip-bg,var(--card-bg-outer))] px-2 text-[13px] font-normal text-foreground shadow-none hover:bg-[var(--admin-status-chip-bg-hover,var(--card-bg-inner))]"
 >
 <span className="flex min-w-0 items-center gap-1.5">
 <span aria-hidden className={cn("size-1.5 shrink-0 rounded-full", dots[status === "published" ? "published" : "draft"])} />
 <span className="truncate">{labels[status as "published"] ?? status}</span>
 </span>
 <AdminIcon icon={ChevronDown} size="xs" className="shrink-0 text-muted-foreground" aria-hidden />
 </DropdownMenuTrigger>
 <DropdownMenuContent align="end" sideOffset={6} className="w-36 min-w-36 p-1">
 <DropdownMenuItem className="gap-2 text-[13px]" onClick={onPublish}>
 <span aria-hidden className={cn("size-1.5 shrink-0 rounded-full", dots.published)} />
 {labels.published}
 </DropdownMenuItem>
 <DropdownMenuItem className="gap-2 text-[13px]" onClick={onUnpublish}>
 <span aria-hidden className={cn("size-1.5 shrink-0 rounded-full", dots.draft)} />
 {labels.draft}
 </DropdownMenuItem>
 </DropdownMenuContent>
 </DropdownMenu>
 )
}
