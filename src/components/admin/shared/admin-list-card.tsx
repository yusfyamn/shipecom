"use client"

import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

interface AdminListCardProps {
 /** Table thead sits on the gray header band, so the card has no title row. */
 children: ReactNode
 /** A title row above the table. List pages leave this out. */
 header?: ReactNode
 footer?: ReactNode
 className?: string
}

/** Admin-card shell for list tables — scrollable inner, optional footer. */
export function AdminListCard({ children, header, footer, className }: AdminListCardProps) {
 return (
 <div className={cn("admin-card admin-list-card--merged-header w-full rounded-(--card-corner) border border-(--table-row-divider) bg-(--card-bg-outer) shadow-none", className)}>
 {header}
 <div className="admin-card-inner m-0 w-full overflow-x-auto rounded-none border-0 bg-(--card-bg-outer) shadow-none [&:has(.)]:overflow-x-visible">
 {children}
 </div>
 {footer ? <div className="admin-card-footer border-t border-(--card-border) py-5.5">{footer}</div> : null}
    </div>
  )
}
