"use client"

import type { ReactNode } from "react"
import { MoreHorizontal } from "@/lib/admin/icons"
import { AdminIcon } from "@/components/admin/shared/admin-icon"
import { AdminTab } from "@/components/admin/shared/admin-surface"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"

type Props = {
  disabled?: boolean
  ariaLabel?: string
  menuClassName?: string
  children: ReactNode
}

/** List toolbar — ⋮ overflow menu on gray icon tab. */
export function ListToolbarMoreMenu({
  disabled,
  ariaLabel = "More actions",
  menuClassName,
  children,
}: Props) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        disabled={disabled}
        nativeButton
        render={
          <AdminTab
            className="admin-tab--icon-only w-8 min-w-8 shrink-0 gap-0 p-0"
            aria-label={ariaLabel}
            disabled={disabled}
          />
        }
      >
        <AdminIcon icon={MoreHorizontal} size="sm" aria-hidden />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        sideOffset={6}
        className={cn("w-52 p-1", menuClassName)}
      >
        {children}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
