"use client"

import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

type Props = {
  active: boolean
  className?: string
  children: ReactNode
}

/** Wraps list tables so select column open/close stays visually centered. */
export function ListTableSelectShell({ active, className, children }: Props) {
  return (
    <div
      className={cn(
        "admin-list-table-select-shell min-w-0",
        active && "admin-list-table-select-shell--active",
        className,
      )}
    >
      {children}
    </div>
  )
}
