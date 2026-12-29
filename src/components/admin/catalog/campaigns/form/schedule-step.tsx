"use client"

import type { ReactNode } from "react"
import { Input } from "@/components/ui/input"
import { catalogCopy } from "@/features/catalog/copy"
import { FormField, FormSection } from "@/components/admin/catalog/products/form/section"
import type { CampaignFormValues } from "@/components/admin/catalog/campaigns/campaign-form"
import type { CampaignFormChange } from "@/components/admin/catalog/campaigns/form/steps"

const copy = catalogCopy.campaigns

/** Optional window. Empty means the campaign starts immediately and never ends. */
export function ScheduleStep({ values, onChange, action }: { values: CampaignFormValues; onChange: CampaignFormChange; action?: ReactNode }) {
  return (
    <FormSection title={copy.steps[3]} action={action}>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <FormField label={copy.startsAt} hint={copy.scheduleHint}>
          <Input type="date" value={values.startsAt} onChange={(event) => onChange("startsAt", event.target.value)} />
        </FormField>
        <FormField label={copy.endsAt}>
          <Input type="date" value={values.endsAt} onChange={(event) => onChange("endsAt", event.target.value)} />
        </FormField>
      </div>
    </FormSection>
  )
}
