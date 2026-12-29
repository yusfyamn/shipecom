import { AdminIcon } from "./admin-icon"
import type { AdminIconComponent } from "@/lib/admin/icons"

export function DetailHeading({ icon, title }: { icon?: AdminIconComponent; title: string }) {
  return (
    <h2 className="flex min-w-0 items-center gap-2 text-headline-medium tracking-tight text-foreground">
      {icon && <AdminIcon icon={icon} className="text-muted-foreground" />}
      {title}
    </h2>
  )
}
