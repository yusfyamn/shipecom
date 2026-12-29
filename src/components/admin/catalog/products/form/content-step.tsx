"use client"

import { FileText as FileTextIcon, Ruler as RulerIcon } from "lucide-react"
import { Input } from "@/components/ui/input"
import { catalogCopy } from "@/features/catalog/copy"
import type { ProductFormValues } from "@/features/catalog/products/product-form-model"
import { FormField, FormSection, textareaClass } from "@/components/admin/catalog/products/form/section"
import { type FormChange } from "@/components/admin/catalog/products/form/steps"

const copy = catalogCopy.products

export function ContentStep({ values, onChange }: { values: ProductFormValues; onChange: FormChange }) {
 return (
 <div className="flex flex-col gap-3">
 <FormSection icon={FileTextIcon} title={copy.sections.content}>
 <Note label={copy.fields.shortDescription} rows={3} value={values.shortDescription} onChange={(value) => onChange("shortDescription", value)} />
 <FormField label={copy.fields.brand} hint={copy.fields.brandHint}>
 <Input value={values.brand} onChange={(event) => onChange("brand", event.target.value)} />
 </FormField>
 <Note label={copy.fields.shipping} hint={copy.fields.shippingHint} rows={4} value={values.shippingNotes} onChange={(value) => onChange("shippingNotes", value)} />
 <Note label={copy.fields.delivery} hint={copy.fields.deliveryHint} rows={3} value={values.deliveryNotes} onChange={(value) => onChange("deliveryNotes", value)} />
 <Note label={copy.fields.care} hint={copy.fields.careHint} rows={3} value={values.careNotes} onChange={(value) => onChange("careNotes", value)} />
 </FormSection>
 <FormSection icon={RulerIcon} title={copy.sections.dimensions}>
 <div className="grid grid-cols-2 gap-4 md:grid-cols-3">
 <Measure label={copy.fields.width} value={values.width} onChange={(value) => onChange("width", value)} />
 <Measure label={copy.fields.height} value={values.height} onChange={(value) => onChange("height", value)} />
 <Measure label={copy.fields.depth} value={values.depth} onChange={(value) => onChange("depth", value)} />
 <Measure label={copy.fields.weight} value={values.weight} onChange={(value) => onChange("weight", value)} />
 <FormField label={copy.fields.material} className="col-span-2">
 <Input value={values.material} onChange={(event) => onChange("material", event.target.value)} />
 </FormField>
 </div>
 </FormSection>
 </div>
 )
}

function Note({
 label,
 hint,
 rows,
 value,
 onChange,
}: {
 label: string
 hint?: string
 rows: number
 value: string
 onChange: (value: string) => void
}) {
 return (
 <FormField label={label} hint={hint}>
 <textarea rows={rows} value={value} onChange={(event) => onChange(event.target.value)} className={textareaClass} />
 </FormField>
 )
}

function Measure({ label, value, onChange }: { label: string; value: string; onChange: (value: string) => void }) {
 return (
 <FormField label={label}>
 <Input inputMode="decimal" value={value} onChange={(event) => onChange(event.target.value)} />
 </FormField>
 )
}
