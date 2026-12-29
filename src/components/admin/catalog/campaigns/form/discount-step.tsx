"use client"

import type { ReactNode } from "react"
import { Input } from "@/components/ui/input"
import { catalogCopy } from "@/features/catalog/copy"
import { ChoiceCards } from "@/components/admin/catalog/campaigns/form/choice-cards"
import { FormField, FormSection } from "@/components/admin/catalog/products/form/section"
import type { CampaignFormValues } from "@/components/admin/catalog/campaigns/campaign-form"
import type { CampaignFormChange } from "@/components/admin/catalog/campaigns/form/steps"

const copy = catalogCopy.campaigns

const METHODS = [
  { value: "percent", label: copy.percent, hint: copy.percentHint },
  { value: "fixed", label: copy.fixed, hint: copy.fixedHint },
  { value: "amount_off", label: copy.amountOff, hint: copy.amountOffHint },
  { value: "buy_x_get_y", label: copy.buyXGetY, hint: copy.buyXGetYMethodHint },
]

/** The one thing the campaign does. The fields below follow the method chosen. */
export function DiscountStep({ values, onChange, action }: { values: CampaignFormValues; onChange: CampaignFormChange; action?: ReactNode }) {
  const money = values.method === "fixed" || values.method === "amount_off"

  return (
    <FormSection title={copy.steps[1]} action={action}>
      <div className="flex flex-col gap-1.5">
        <span className="text-caption-1-medium text-foreground">{copy.method}</span>
        <ChoiceCards
          name="campaign-method"
          label={copy.method}
          value={values.method}
          choices={METHODS}
          onChange={(method) => onChange("method", method as CampaignFormValues["method"])}
        />
      </div>
      {values.method === "buy_x_get_y" ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField label={copy.buyQuantity} hint={copy.buyXGetYHint} required>
            <Input
              type="number"
              min="1"
              step="1"
              value={values.buyQuantity}
              onChange={(event) => onChange("buyQuantity", event.target.value)}
              required
            />
          </FormField>
          <FormField label={copy.getQuantity} required>
            <Input
              type="number"
              min="1"
              step="1"
              value={values.getQuantity}
              onChange={(event) => onChange("getQuantity", event.target.value)}
              required
            />
          </FormField>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {values.method === "amount_off" ? (
            <FormField label={copy.spend} hint={copy.spendHint} required>
              <Input
                type="number"
                min="0"
                step="0.01"
                value={values.minSubtotal}
                onChange={(event) => onChange("minSubtotal", event.target.value)}
                required
              />
            </FormField>
          ) : null}
          <FormField label={values.method === "amount_off" ? copy.getOff : money ? copy.valueFixed : copy.valuePercent} required>
            <Input
              type="number"
              min="0"
              step={money ? "0.01" : "1"}
              value={values.value}
              onChange={(event) => onChange("value", event.target.value)}
              required
            />
          </FormField>
        </div>
      )}
    </FormSection>
  )
}
