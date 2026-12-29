"use client"

import { DetailHeading } from "@/components/admin/shared/detail-heading"
import type { AdminIconComponent } from "@/lib/admin/icons"
import type { ComponentProps, ReactNode } from "react"
import { AdminCard } from "@/components/admin/shared/admin-surface"
import { adminSurface } from "@/lib/admin/ui/surface-classes"
import { cn } from "@/lib/utils"
import "./detail-section.css"

type DetailSectionProps = {
 icon?: AdminIconComponent
 title: string
 children: ReactNode
 footer?: ReactNode
 className?: string
}

export function DetailSection({ icon, title, children, footer, className }: DetailSectionProps) {
 return (
 <AdminCard className={cn("admin-form-card admin-order-detail-card flex h-full min-w-0 w-full flex-col", className)}>
 <div className="admin-card-title">
 <DetailHeading icon={icon} title={title} />
 </div>
 <div className={cn(adminSurface.cardBody, "min-w-0 flex-1")}>{children}</div>
      {footer ? (
        <div className="flex flex-wrap items-center justify-between gap-2 px-3 pb-3 pt-1.5 [&>button]:min-w-0">
          {footer}
        </div>
      ) : null}
    </AdminCard>
  )
}

export function DetailRow({ label, value }: { label: string; value: ReactNode }) {
 return (
 <div className="flex min-h-9 items-center justify-between gap-4 text-body-regular">
 <span className="shrink-0 text-muted-foreground">{label}</span>
 <span className="min-w-0 text-right tabular-nums text-foreground [overflow-wrap:anywhere]">{value}</span>
 </div>
 )
}

export function DetailInsetList({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn(adminSurface.list, className)} {...props} />
}
