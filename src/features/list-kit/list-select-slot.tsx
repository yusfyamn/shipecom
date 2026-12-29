"use client"

import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

type Props = {
  /** Select mode on — animates column width open/closed. */
  active: boolean
  className?: string
  children?: ReactNode
  /** Header spacer uses aria-hidden when closed. */
  ariaHidden?: boolean
}

/** Animated checkbox column shell (orders/customers list tables). */
export function ListSelectSlot({ active, className, children, ariaHidden = true }: Props) {
  return (
    <div
      className={cn("admin-list-select-slot", active && "admin-list-select-slot--open", className)}
      aria-hidden={!active && ariaHidden ? true : undefined}
    >
      {children != null ? (
        <div className="admin-list-select-slot__inner">{children}</div>
      ) : null}
    </div>
  )
}
