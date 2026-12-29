"use client"

import type { ProductFormValues } from "@/features/catalog/products/product-form-model"
import { BasicsStep } from "@/components/admin/catalog/products/form/basics-step"
import { ContentStep } from "@/components/admin/catalog/products/form/content-step"
import { PricingStep } from "@/components/admin/catalog/products/form/pricing-step"
import { RelatedSection } from "@/components/admin/catalog/products/form/related"
import type { ProductSearchHit } from "@/server/db/catalog/catalog-store"
import { SeoStep } from "@/components/admin/catalog/products/form/seo-step"
import { VariantsSection } from "@/components/admin/catalog/products/form/variants"

export type StepId = "basics" | "pricing" | "seo" | "relations" | "content"

export type CategoryOption = { id: string; name: string; parentId: string | null }
export type CollectionOption = { id: string; title: string }

export type FormChange = <K extends keyof ProductFormValues>(key: K, value: ProductFormValues[K]) => void

export function StepBody({
 step,
 mode,
 values,
 categories,
 collections,
 categoryOpen,
 errors,
 productId,
 relatedProducts,
 uploadsOn,
 onChange,
 onRegenerateHandle,
 onCategoryOpen,
}: {
 step: StepId
 mode: "create" | "edit"
 values: ProductFormValues
 categories: CategoryOption[]
 collections: CollectionOption[]
 categoryOpen: boolean
 errors: Record<string, string>
 productId?: string
 relatedProducts: ProductSearchHit[]
 uploadsOn: boolean
 onChange: FormChange
 onRegenerateHandle: () => void
 onCategoryOpen: (open: boolean) => void
}) {
 if (step === "basics") {
 return (
 <BasicsStep
 mode={mode}
 values={values}
 categories={categories}
 collections={collections}
 categoryOpen={categoryOpen}
 errors={errors}
 uploadsOn={uploadsOn}
 onChange={onChange}
 onRegenerateHandle={onRegenerateHandle}
 onCategoryOpen={onCategoryOpen}
 />
 )
 }
 if (step === "pricing") return <PricingStep values={values} errors={errors} onChange={onChange} />
 if (step === "seo") return <SeoStep mode={mode} values={values} onChange={onChange} />
 if (step === "relations") {
 return (
 <div className="flex flex-col gap-3">
 <VariantsSection
 handle={values.handle}
 title={values.title}
 self={values.optionLabels}
 members={values.variants}
 onSelfChange={(labels) => onChange("optionLabels", labels)}
 onChange={(members) => onChange("variants", members)}
 />
 <RelatedSection
 ids={values.relatedProductIds}
 productId={productId}
 initial={relatedProducts}
 onChange={(ids) => onChange("relatedProductIds", ids)}
 />
 </div>
 )
 }
 return <ContentStep values={values} onChange={onChange} />
}
