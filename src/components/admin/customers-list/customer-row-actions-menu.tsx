"use client"

import type { SyntheticEvent } from "react"
import { Archive, MoreHorizontal, Trash2 } from "@/lib/admin/icons"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { adminSurface } from "@/lib/admin/ui/surface-classes"
import { customerCopy as copy } from "@/features/customers/copy"

type Props = {
  selectMode: boolean
  onArchive: () => void
  onDelete: () => void
}

export function CustomerRowActionsMenu({ selectMode, onArchive, onDelete }: Props) {
  if (selectMode) return null

  const stop = (e: SyntheticEvent) => e.stopPropagation()

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        data-skip-row-expand
        className={adminSurface.listRowActionsTrigger}
        aria-label={copy.rowActions}
        onClick={stop}
      >
        <MoreHorizontal className="size-4" strokeWidth={1.75} aria-hidden />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        sideOffset={6}
        className="admin-root admin-row-actions-menu w-52 p-1"
        onClick={stop}
        onPointerDown={stop}
      >
        <DropdownMenuItem onClick={onArchive}>
          <Archive className="size-4 shrink-0 opacity-80" strokeWidth={1.75} aria-hidden />
          <span className="flex-1 truncate">{copy.archiveCustomer}</span>
        </DropdownMenuItem>
        <DropdownMenuItem variant="destructive" onClick={onDelete}>
          <Trash2 className="size-4 shrink-0 opacity-80" strokeWidth={1.75} aria-hidden />
          <span className="flex-1 truncate">{copy.deleteCustomer}</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
