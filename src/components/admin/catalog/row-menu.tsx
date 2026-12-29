"use client"

import type { ReactNode, SyntheticEvent } from "react"
import { MoreHorizontal } from "@/lib/admin/icons"
import { AdminIcon } from "@/components/admin/shared/admin-icon"
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from "@/components/ui/dropdown-menu"
import { adminSurface } from "@/lib/admin/ui/surface-classes"

/**
 * The row actions trigger every catalog list repeats: a "…" button that must
 * not expand the row, opening a menu aligned to the end. The items differ per
 * list, so they are passed in.
 */
export function CatalogRowMenu({
 label,
 disabled,
 width = "w-52",
 children,
}: {
 label: string
 disabled?: boolean
 width?: string
 children: ReactNode
}) {
 const stop = (event: SyntheticEvent) => event.stopPropagation()
 return (
 <DropdownMenu>
 <DropdownMenuTrigger
 data-skip-row-expand
 disabled={disabled}
 className={adminSurface.listRowActionsTrigger}
 aria-label={label}
 onClick={stop}
 >
 <AdminIcon icon={MoreHorizontal} size="sm" />
 </DropdownMenuTrigger>
 <DropdownMenuContent align="end" sideOffset={6} className={`admin-row-actions-menu ${width} p-1`} onClick={stop}>
 {children}
 </DropdownMenuContent>
 </DropdownMenu>
 )
}
