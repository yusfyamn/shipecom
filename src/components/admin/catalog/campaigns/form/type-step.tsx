"use client"

import type { ReactNode } from "react"
import { Input } from "@/components/ui/input"
import { catalogCopy } from "@/features/catalog/copy"
import { ChoiceCards } from "@/components/admin/catalog/campaigns/form/choice-cards"
import { FormField, FormSection } from "@/components/admin/catalog/products/form/section"
import type { CampaignFormValues } from "@/components/admin/catalog/campaigns/campaign-form"
import type { CampaignFormChange } from "@/components/admin/catalog/campaigns/form/steps"

const copy = catalogCopy.campaigns

/** The first decision: a code the customer types, or a discount that applies on its own. */
export function TypeStep({ values, onChange, action }: { values: CampaignFormValues; onChange: CampaignFormChange; action?: ReactNode }) {
  return (
    <FormSection title={copy.steps[0]} action={action}>
      <ChoiceCards
        name="campaign-application"
        label={copy.applicationLabel}
        value={values.application}
        onChange={(application) => onChange("application", application as CampaignFormValues["application"])}
        choices={[
          { value: "code", label: copy.byCode, hint: copy.byCodeHint },
          { value: "automatic", label: copy.automatic, hint: copy.automaticHint },
        ]}
      />
      <FormField label={copy.name} hint={copy.nameHint}>
        <Input value={values.name} onChange={(event) => onChange("name", event.target.value)} />
      </FormField>
      {values.application === "code" ? (
        <FormField label={copy.code} hint={copy.codeHint} required>
          <Input
            value={values.code}
            onChange={(event) => onChange("code", event.target.value.toUpperCase())}
            required
            className="font-mono uppercase"
          />
        </FormField>
      ) : null}
    </FormSection>
  )
}
