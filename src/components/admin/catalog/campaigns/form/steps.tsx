"use client"

import type { ReactNode } from "react"
import { ConditionsStep } from "@/components/admin/catalog/campaigns/form/conditions-step"
import { DiscountStep } from "@/components/admin/catalog/campaigns/form/discount-step"
import { ScheduleStep } from "@/components/admin/catalog/campaigns/form/schedule-step"
import { TypeStep } from "@/components/admin/catalog/campaigns/form/type-step"
import type { CampaignFormValues, ScopeProduct } from "@/components/admin/catalog/campaigns/campaign-form"

export type CampaignStepId = "type" | "discount" | "conditions" | "schedule"

export type CampaignFormChange = <K extends keyof CampaignFormValues>(key: K, value: CampaignFormValues[K]) => void

export function CampaignStepBody({
  step,
  values,
  products,
  collections,
  onChange,
  onAddProduct,
  onRemoveProduct,
  action,
}: {
  step: CampaignStepId
  values: CampaignFormValues
  products: ScopeProduct[]
  collections: { id: string; title: string }[]
  onChange: CampaignFormChange
  onAddProduct: () => void
  onRemoveProduct: (id: string) => void
  action?: ReactNode
}) {
  if (step === "type") return <TypeStep values={values} onChange={onChange} action={action} />
  if (step === "discount") return <DiscountStep values={values} onChange={onChange} action={action} />
  if (step === "conditions") {
    return (
      <ConditionsStep
        values={values}
        products={products}
        collections={collections}
        onChange={onChange}
        onAddProduct={onAddProduct}
        onRemoveProduct={onRemoveProduct}
        action={action}
      />
    )
  }
  return <ScheduleStep values={values} onChange={onChange} action={action} />
}
