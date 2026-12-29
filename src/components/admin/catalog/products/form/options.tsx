"use client"

import { Input } from "@/components/ui/input"
import { catalogCopy } from "@/features/catalog/copy"
import type { ProductOptionLabels } from "@/features/catalog/products/product-form-model"
import { FormField } from "@/components/admin/catalog/products/form/section"

const copy = catalogCopy.products.fields

const FIELDS = [
 ["color", copy.color],
 ["size", copy.size],
 ["material", copy.optionMaterial],
 ["style", copy.style],
] as const

/** Free-text option labels that make one product a variant of another. */
export function OptionFields({
 labels,
 onChange,
}: {
 labels: ProductOptionLabels
 onChange: (patch: Partial<ProductOptionLabels>) => void
}) {
 return (
 <div className="grid grid-cols-2 gap-2">
 {FIELDS.map(([key, label]) => (
 <FormField key={key} label={label}>
 <Input
 className="h-7"
 value={labels[key]}
 onChange={(event) => onChange({ [key]: event.target.value })}
 />
 </FormField>
 ))}
 </div>
 )
}
