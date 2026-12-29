import { Badge } from "@/components/ui/badge"
import { ADMIN_STATUS_TONE, type AdminStatusTone } from "@/lib/admin/ui/status-tone"
import { catalogCopy } from "@/features/catalog/copy"

const toneFor: Record<string, AdminStatusTone> = {
  published: "success",
  active: "success",
  approved: "success",
  sent: "success",
  draft: "muted",
 archived: "muted",
  inactive: "muted",
  disabled: "muted",
  anonymous: "muted",
  pending: "warning",
  awaiting: "warning",
  scheduled: "info",
  rejected: "danger",
  expired: "danger",
  registered: "info",
  guest: "purple",
  code: "info",
  automatic: "purple",
}

export function StatusBadge({ status }: { status: string }) {
  const labels = catalogCopy.status as Record<string, string>
  const tone = toneFor[status] ?? "muted"
  return (
    <Badge variant="outline" className={ADMIN_STATUS_TONE[tone]}>
      {labels[status] ?? status}
    </Badge>
  )
}
