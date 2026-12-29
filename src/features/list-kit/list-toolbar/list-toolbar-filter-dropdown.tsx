"use client"

import type { ReactNode } from "react"
import { AdminTab } from "@/components/admin/shared/admin-surface"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

type Props = {
  open: boolean
  onOpenChange: (open: boolean) => void
  active?: boolean
  disabled?: boolean
  ariaLabel: string
  /** Label row inside the tab (icon + text). */
  trigger: ReactNode
  children: ReactNode
}

/** List toolbar — Filter tab + dropdown shell; menu body is page-specific. */
export function ListToolbarFilterDropdown({
  open,
  onOpenChange,
  active = false,
  disabled,
  ariaLabel,
  trigger,
  children,
}: Props) {
  return (
    <div className="inline-flex shrink-0">
      <DropdownMenu open={open} onOpenChange={onOpenChange}>
        <DropdownMenuTrigger
          disabled={disabled}
          nativeButton
          render={
            <AdminTab
              active={active}
              aria-haspopup="menu"
              aria-label={ariaLabel}
              disabled={disabled}
              className="admin-tab--list-toolbar"
            />
          }
        >
          {trigger}
        </DropdownMenuTrigger>
        <DropdownMenuContent
          align="end"
          sideOffset={6}
          className="admin-root admin-list-filter-menu w-80 p-0"
        >
          {children}
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  )
}
