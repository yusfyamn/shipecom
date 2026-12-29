"use client"

import { Truck as SectionIcon } from "lucide-react"
import { ExternalLink, Mail } from "@/lib/admin/icons"
import { Input } from "@/components/ui/input"
import { adminSurface } from "@/lib/admin/ui/surface-classes"
import { resolveShipmentTrackingUrl } from "@/lib/shipment-tracking"
import { cn } from "@/lib/utils"
import { DetailSection } from "./detail-section"
import { orderCopy as copy } from "@/features/orders/copy"

type Props = {
  trackingNumber: string
  cargoCompany: string
  onTrackingChange: (value: string) => void
  onCargoChange: (value: string) => void
  saving: boolean
  sendingEmail: boolean
  onSave: () => void
  onSendEmail: () => void
}

export function OrderDetailTrackingSection({
  trackingNumber,
  cargoCompany,
  onTrackingChange,
  onCargoChange,
  saving,
  sendingEmail,
  onSave,
  onSendEmail,
}: Props) {
  const trackingUrl = resolveShipmentTrackingUrl(cargoCompany, trackingNumber)

 return (
 <DetailSection icon={SectionIcon} title={copy.detail.tracking}>
 <div className="admin-order-tracking-body space-y-3">
 <div>
 <label className="admin-order-field-label">{copy.detail.trackingNumber}</label>
 <Input
 placeholder={copy.detail.trackingPlaceholder}
            value={trackingNumber}
            onChange={(e) => onTrackingChange(e.target.value)}
            className={cn(adminSurface.inputField)}
          />
 </div>
 <div>
 <label className="admin-order-field-label">{copy.detail.carrierLabel}</label>
 <Input
 placeholder={copy.detail.carrierPlaceholder}
            value={cargoCompany}
            onChange={(e) => onCargoChange(e.target.value)}
            className={cn(adminSurface.inputField)}
          />
        </div>
        {trackingUrl ? (
          <a
            href={trackingUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-caption-1-regular text-foreground hover:underline"
          >
            <ExternalLink className="h-3 w-3" /> {copy.detail.openTracking}
          </a>
 ) : null}
 <div className="flex items-center justify-between gap-2 pt-1">
 <button type="button" onClick={onSave} disabled={saving} className={adminSurface.tab}>
 {saving ? copy.detail.saving : copy.detail.save}
 </button>
 <button
 type="button"
 onClick={onSendEmail}
 disabled={sendingEmail}
 aria-label={copy.detail.sendEmail}
 className={adminSurface.primaryBtnSm}
 >
 <Mail className="h-3.5 w-3.5" />
 {sendingEmail ? copy.detail.sending : copy.detail.send}
 </button>
 </div>
 </div>
 </DetailSection>
  )
}
