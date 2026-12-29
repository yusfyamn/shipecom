"use client"

import type { ReactNode } from "react"
import { cn } from "@/lib/utils"
import { adminFilterFieldLabelClass } from "@/lib/admin/ui/ui-classes"

export { adminFilterControlClass } from "@/lib/admin/ui/ui-classes"

interface AdminFilterFieldProps {
  label: string
  children: ReactNode
  className?: string
}

/** Label + control for list filter dropdown bodies (list-kit panels). */
export function AdminFilterField({ label, children, className }: AdminFilterFieldProps) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label className={adminFilterFieldLabelClass}>{label}</label>
      {children}
    </div>
  )
}
