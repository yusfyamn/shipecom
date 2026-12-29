"use client"

import { Button } from "@/components/ui/button"
import { AdminIcon } from "@/components/admin/shared/admin-icon"
import type { AdminIconComponent } from "@/lib/admin/icons"
import { cn } from "@/lib/utils"
import { sharedCopy as copy } from "@/components/admin/shared/copy"

interface AdminEmptyStateProps {
  icon: AdminIconComponent
  title: string
  description?: string
 /** Filtered empty state shown */
 onClearFilters?: () => void
 className?: string
}

export function AdminEmptyState({
 icon: Icon,
 title,
 description,
 onClearFilters,
 className,
}: AdminEmptyStateProps) {
  return (
    <div className={cn("mx-auto flex max-w-sm flex-col items-center gap-2", className)}>
      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[var(--bg-subtle)] text-muted-foreground">
        <AdminIcon icon={Icon} size="lg" className="text-muted-foreground" />
      </div>
      <p className="text-body-medium text-foreground">{title}</p>
      {description ? <p className="text-caption-1-regular text-muted-foreground">{description}</p> : null}
 {onClearFilters ? (
 <Button variant="outline" size="sm" className="mt-1 h-9 min-w-[88px] text-caption-1-regular" onClick={onClearFilters}>
 {copy.clearFilters}
 </Button>
 ) : null}
 </div>
  )
}

interface AdminTableEmptyRowProps {
  colSpan: number
  icon: AdminIconComponent
  title: string
  description?: string
 onClearFilters?: () => void
}

/** Empty state row inside TableBody */
export function AdminTableEmptyRow({
 colSpan,
 icon,
 title,
 description,
 onClearFilters,
}: AdminTableEmptyRowProps) {
  return (
    <tr className="hover:bg-transparent" data-admin-table-empty>
      <td colSpan={colSpan} className="p-0 text-center">
        <div className="admin-table-empty-inner flex min-h-[16rem] flex-col items-center justify-center px-4 py-14">
          <AdminEmptyState
            icon={icon}
            title={title}
            description={description}
 onClearFilters={onClearFilters}
 />
        </div>
      </td>
    </tr>
  )
}
