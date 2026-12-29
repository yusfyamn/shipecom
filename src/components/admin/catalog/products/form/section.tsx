import { DetailHeading } from "@/components/admin/shared/detail-heading"
import type { AdminIconComponent } from "@/lib/admin/icons"
import type { ReactNode } from "react"
import { adminSurface } from "@/lib/admin/ui/surface-classes"
import { cn } from "@/lib/utils"

export const textareaClass =
 "w-full rounded-lg border border-input bg-transparent px-2.5 py-2 text-body-regular outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"

export function FormSection({
 icon,
 title,
 action,
 children,
}: {
 icon?: AdminIconComponent
 title: string
 action?: ReactNode
 children: ReactNode
}) {
 return (
 <section className="admin-card admin-form-card flex flex-col">
 <div className="admin-card-title">
 <DetailHeading icon={icon} title={title} />
 {action}
 </div>
 <div className={cn(adminSurface.cardBody, "flex flex-col gap-4")}>{children}</div>
 </section>
 )
}

export function FormField({
 label,
 hint,
 required,
 error,
 className,
 children,
}: {
 label: string
 hint?: string
 required?: boolean
 error?: string
 className?: string
 children: ReactNode
}) {
 return (
 <label className={cn("flex flex-col gap-1.5", className)}>
 <span className="text-caption-1-medium text-foreground">
 {label}
 {required ? <span className="text-destructive"> *</span> : null}
 </span>
 {children}
 {error ? <span className="text-caption-1-regular text-destructive">{error}</span> : null}
 {hint && !error ? <span className="text-caption-2-regular text-muted-foreground">{hint}</span> : null}
 </label>
 )
}
