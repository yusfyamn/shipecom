"use client"

import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

/** Card shell inside list filter dropdowns (orders-style Apply/Cancel footer). */
export function ListToolbarFilterPanel({
  children,
  footer,
  className,
}: {
  children: ReactNode
  footer: ReactNode
  className?: string
}) {
  return (
    <div className={cn("admin-card admin-list-filter-panel", className)}>
 <div className="admin-card-inner overflow-hidden p-1.5">{children}</div>
 <div className="admin-list-filter-panel__footer flex min-h-11 items-center px-2.5 pt-1.5 pb-2">
 <div className="flex w-full items-center justify-between gap-2">{footer}</div>
 </div>
    </div>
  )
}

export function ListToolbarFilterPanelFooter({
  onCancel,
  onApply,
  applyDisabled,
  cancelLabel = "Cancel",
  applyLabel = "Apply",
}: {
  onCancel: () => void
  onApply: () => void
  applyDisabled?: boolean
  cancelLabel?: string
  applyLabel?: string
}) {
  return (
    <>
      <button
        type="button"
        className="inline-flex h-7 min-h-7 items-center justify-center rounded-md px-2 text-[13px] leading-none text-muted-foreground hover:text-foreground"
        onClick={onCancel}
      >
        {cancelLabel}
      </button>
      <button
        type="button"
        disabled={applyDisabled}
        className="admin-btn-primary admin-btn-primary--sm"
        onClick={onApply}
      >
        {applyLabel}
      </button>
    </>
  )
}
