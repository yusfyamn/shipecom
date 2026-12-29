"use client"

import { Tag as TagIcon } from "lucide-react"
import { Input } from "@/components/ui/input"
import { catalogCopy } from "@/features/catalog/copy"
import type { ProductFormValues } from "@/features/catalog/products/product-form-model"
import { FormField, FormSection } from "@/components/admin/catalog/products/form/section"
import { ProductVariantsSection } from "@/components/admin/catalog/products/form/product-variants"
import type { FormChange } from "@/components/admin/catalog/products/form/steps"

const copy = catalogCopy.products

export function PricingStep({
 values,
 errors,
 onChange,
}: {
 values: ProductFormValues
 errors: Record<string, string>
 onChange: FormChange
}) {
 const sale = Number(values.price)
 const list = Number(values.compareAt)
 const percent = values.compareAt !== "" && list > sale && sale > 0 ? Math.round((1 - sale / list) * 100) : 0
  return (
    <div className="flex flex-col gap-4">
    <FormSection icon={TagIcon} title={copy.sections.pricing}>
 <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
 <FormField label={copy.fields.price} required error={errors.price}>
 <Input inputMode="decimal" value={values.price} onChange={(event) => onChange("price", event.target.value)} />
 </FormField>
 <FormField label={copy.fields.compareAt} error={errors.compareAt}>
 <Input inputMode="decimal" value={values.compareAt} onChange={(event) => onChange("compareAt", event.target.value)} />
 </FormField>
 <FormField label={copy.fields.sku} error={errors.sku}>
 <Input value={values.sku} onChange={(event) => onChange("sku", event.target.value)} />
 </FormField>
 <FormField label={copy.fields.barcode}>
 <Input inputMode="numeric" value={values.barcode} onChange={(event) => onChange("barcode", event.target.value)} />
 </FormField>
 <FormField label={copy.fields.stock} hint={copy.fields.stockHint} error={errors.stock}>
 <Input inputMode="numeric" value={values.stock} onChange={(event) => onChange("stock", event.target.value)} />
 </FormField>
 {percent > 0 ? <DiscountPreview list={values.compareAt} sale={values.price} percent={percent} /> : null}
      </div>
    </FormSection>
    {errors.productVariants && <p role="alert" className="text-sm text-red-600">{errors.productVariants}</p>}
    <ProductVariantsSection
      variants={values.productVariants}
      onChange={(productVariants) => onChange("productVariants", productVariants)}
    />
    </div>
  )
}

function DiscountPreview({ list, sale, percent }: { list: string; sale: string; percent: number }) {
 return (
 <p className="rounded-lg border border-border px-3 py-2 text-body-regular text-muted-foreground md:col-span-2">
 {copy.preview.storefront}: <span className="line-through">{list}</span>
 {" → "}
 <span className="text-body-medium text-foreground">{sale}</span>{" "}
 <span className="rounded bg-blue-100 px-1.5 py-0.5 text-caption-2-medium text-blue-700">
 %{percent} {copy.preview.discount}
 </span>
 </p>
 )
}
