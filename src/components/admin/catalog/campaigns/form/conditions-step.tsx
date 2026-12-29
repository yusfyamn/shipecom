"use client"

import type { ReactNode } from "react"
import { Input } from "@/components/ui/input"
import { catalogCopy } from "@/features/catalog/copy"
import { FormField, FormSection } from "@/components/admin/catalog/products/form/section"
import { CampaignScopeSection } from "@/components/admin/catalog/campaigns/scope-section"
import type { CampaignFormValues, ScopeProduct } from "@/components/admin/catalog/campaigns/campaign-form"
import type { CampaignFormChange } from "@/components/admin/catalog/campaigns/form/steps"

const copy = catalogCopy.campaigns

/** Optional limits: what the discount covers, a minimum order, and how many times it can be used. */
export function ConditionsStep({
  values,
  products,
  collections,
  onChange,
  onAddProduct,
  onRemoveProduct,
  action,
}: {
  values: CampaignFormValues
  products: ScopeProduct[]
  collections: { id: string; title: string }[]
  onChange: CampaignFormChange
  onAddProduct: () => void
  onRemoveProduct: (id: string) => void
  action?: ReactNode
}) {
  return (
    <div className="flex flex-col gap-4">
      <CampaignScopeSection
        scope={values.scope}
        scopeId={values.scopeId}
        products={products}
        collections={collections}
        onScope={(scope) => onChange("scope", scope)}
        onScopeId={(scopeId) => onChange("scopeId", scopeId)}
        onAddProduct={onAddProduct}
        onRemoveProduct={onRemoveProduct}
      />
      <FormSection title={copy.steps[2]} action={action}>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <FormField label={copy.minSubtotal} hint={copy.minSubtotalHint}>
            <Input
              type="number"
              min="0"
              step="0.01"
              value={values.requirement}
              onChange={(event) => onChange("requirement", event.target.value)}
            />
          </FormField>
          <FormField label={copy.usageLimit} hint={copy.usageLimitHint}>
            <Input
              type="number"
              min="1"
              step="1"
              value={values.usageLimit}
              onChange={(event) => onChange("usageLimit", event.target.value)}
            />
          </FormField>
        </div>
      </FormSection>
    </div>
  )
}
