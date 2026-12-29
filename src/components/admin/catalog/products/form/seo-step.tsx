"use client"

import { Search as SearchIcon } from "lucide-react"
import { catalogCopy } from "@/features/catalog/copy"
import type { ProductFormValues } from "@/features/catalog/products/product-form-model"
import { SeoFields } from "@/components/admin/catalog/products/form/seo"
import { FormSection } from "@/components/admin/catalog/products/form/section"
import type { FormChange } from "@/components/admin/catalog/products/form/steps"

const copy = catalogCopy.products

export function SeoStep({
 mode,
 values,
 onChange,
}: {
 mode: "create" | "edit"
 values: ProductFormValues
 onChange: FormChange
}) {
 return (
 <FormSection icon={SearchIcon} title={copy.sections.seo}>
 {mode === "edit" ? (
 <SeoFields
 title={values.seoTitle}
 description={values.seoDescription}
 keywords={values.seoKeywords}
 productTitle={values.title}
 handle={values.handle}
 onChange={(patch) => {
 if (patch.seoTitle !== undefined) onChange("seoTitle", patch.seoTitle)
 if (patch.seoDescription !== undefined) onChange("seoDescription", patch.seoDescription)
 if (patch.seoKeywords !== undefined) onChange("seoKeywords", patch.seoKeywords)
 }}
 />
 ) : (
 <p className="text-body-regular text-muted-foreground">{copy.sections.seoLocked}</p>
 )}
 </FormSection>
 )
}
