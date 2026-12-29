"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { AdminSegmentedControl } from "@/components/admin/shared/admin-segmented-control"
import { useAdminCrumb } from "@/components/admin/shared/admin-crumb"
import { adminRoutes } from "@/config/admin-routes"
import { adminSurface } from "@/lib/admin/ui/surface-classes"
import { cn } from "@/lib/utils"
import { catalogCopy } from "@/features/catalog/copy"
import { createCampaignAction, updateCampaignAction } from "@/features/catalog/campaigns/campaign-actions"
import { ProductPicker } from "@/components/admin/catalog/products/form/product-picker"
import { CampaignStatusMenu } from "@/components/admin/catalog/campaigns/list/status-menu"
import { CampaignStepBody, type CampaignStepId } from "@/components/admin/catalog/campaigns/form/steps"

const copy = catalogCopy.campaigns

const STEPS: { id: CampaignStepId; label: string }[] = [
  { id: "type", label: copy.steps[0] },
  { id: "discount", label: copy.steps[1] },
  { id: "conditions", label: copy.steps[2] },
  { id: "schedule", label: copy.steps[3] },
]

export type CampaignFormValues = {
  code: string
  name: string
  application: "code" | "automatic"
  method: "percent" | "fixed" | "amount_off" | "buy_x_get_y"
  value: string
  buyQuantity: string
  getQuantity: string
  minSubtotal: string
  requirement: string
  usageLimit: string
  scope: "order" | "products" | "collection"
  scopeId: string
  startsAt: string
  endsAt: string
  status: "active" | "disabled"
}

export type ScopeProduct = { id: string; title: string }

export function CampaignForm({
  mode,
  campaignId,
  initial,
  usageCount,
  collections,
  products: initialProducts = [],
}: {
  mode: "create" | "edit"
  campaignId?: string
  initial: CampaignFormValues
  usageCount?: number
  collections: { id: string; title: string }[]
  products?: ScopeProduct[]
}) {
  const router = useRouter()
  const [values, setValues] = useState(initial)
  const [products, setProducts] = useState<ScopeProduct[]>(initialProducts)
  const [step, setStep] = useState<CampaignStepId>("type")
  const [pickerOpen, setPickerOpen] = useState(false)
  const [saving, setSaving] = useState(false)

  function set<K extends keyof CampaignFormValues>(key: K, value: CampaignFormValues[K]) {
    setValues((current) => ({ ...current, [key]: value }))
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaving(true)
    const formData = new FormData()
    formData.set("code", values.application === "code" ? values.code : "")
    formData.set("name", values.name)
    formData.set("application", values.application)
    formData.set("method", values.method)
    formData.set("value", values.value)
    formData.set("buyQuantity", values.buyQuantity)
    formData.set("getQuantity", values.getQuantity)
    formData.set("minSubtotal", values.minSubtotal)
    formData.set("requirement", values.requirement)
    formData.set("usageLimit", values.usageLimit)
    formData.set("scope", values.scope)
    formData.set("scopeId", values.scope === "products" ? products.map((product) => product.id).join(",") : values.scopeId)
    formData.set("startsAt", values.startsAt)
    formData.set("endsAt", values.endsAt)
    formData.set("status", values.status)

    if (mode === "create") {
      const result = await createCampaignAction(formData)
      setSaving(false)
      if (!result.ok) {
        toast.error(result.error)
        return
      }
      toast.success(copy.saved)
      router.push(adminRoutes.campaignEdit(result.id))
      return
    }
    const result = await updateCampaignAction(campaignId!, formData)
    setSaving(false)
    if (!result.ok) {
      toast.error(result.error)
      return
    }
    toast.success(copy.saved)
    router.refresh()
  }

  const stepIndex = STEPS.findIndex((item) => item.id === step)
  const title = values.name.trim() || values.code || copy.add
  useAdminCrumb(mode === "create" ? copy.add : title)

  return (
    <form onSubmit={submit} className="flex flex-col gap-6">
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
        <div className="flex justify-center">
          <AdminSegmentedControl
            className="admin-product-form-steps"
            size="lg"
           
            aria-label={copy.stepsLabel}
            value={step}
            onChange={setStep}
            options={STEPS.map((item) => ({ value: item.id, label: item.label }))}
          />
        </div>
        <CampaignStepBody
          step={step}
          values={values}
          products={products}
          collections={collections}
          onChange={set}
          onAddProduct={() => setPickerOpen(true)}
          onRemoveProduct={(id) => setProducts((current) => current.filter((entry) => entry.id !== id))}
          action={
            <div className="flex flex-wrap items-center justify-end gap-2">
              {mode === "edit" && usageCount != null ? (
                <span className="shrink-0 text-caption-2-regular text-muted-foreground">
                  {copy.usageOf(usageCount, values.usageLimit ? Number(values.usageLimit) : null)}
                </span>
              ) : null}
              <CampaignStatusMenu
                state={values.status === "disabled" ? "disabled" : "active"}
                onSetStatus={(status) => set("status", status)}
              />
              <Link href={adminRoutes.campaigns} className={adminSurface.outlineBtnSm}>
                {copy.cancel}
              </Link>
              <button type="submit" className={adminSurface.primaryBtnSm} disabled={saving}>
                {mode === "create" ? copy.create : copy.save}
              </button>
            </div>
          }
        />
        <div className="flex items-center justify-between">
          <button
            type="button"
            className={cn(adminSurface.outlineBtnSm, "admin-form-step-btn")}
            disabled={stepIndex === 0}
            onClick={() => stepIndex > 0 && setStep(STEPS[stepIndex - 1]!.id)}
          >
            {copy.previous}
          </button>
          {stepIndex < STEPS.length - 1 ? (
            <button
              type="button"
              className={cn(adminSurface.outlineBtnSm, "admin-form-step-btn")}
              onClick={() => setStep(STEPS[stepIndex + 1]!.id)}
            >
              {copy.next}
            </button>
          ) : (
            <button type="submit" className={adminSurface.primaryBtnSm} disabled={saving}>
              {mode === "create" ? copy.create : copy.save}
            </button>
          )}
        </div>
      </div>

      <ProductPicker
        open={pickerOpen}
        title={copy.productsAdd}
        excludeHandles={[]}
        excludeIds={products.map((product) => product.id)}
        onPick={(product) => {
          setProducts((current) => [...current, { id: product.id, title: product.title }])
          setPickerOpen(false)
        }}
        onClose={() => setPickerOpen(false)}
      />
    </form>
  )
}
