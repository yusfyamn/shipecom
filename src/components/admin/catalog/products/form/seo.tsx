"use client"

import { Search } from "lucide-react"
import { Input } from "@/components/ui/input"
import { catalogCopy } from "@/features/catalog/copy"
import { FormField, textareaClass } from "@/components/admin/catalog/products/form/section"

const copy = catalogCopy.products

export function SeoFields({
 title,
 description,
 keywords,
 productTitle,
 handle,
 onChange,
}: {
 title: string
 description: string
 keywords: string
 productTitle: string
 handle: string
 onChange: (patch: { seoTitle?: string; seoDescription?: string; seoKeywords?: string }) => void
}) {
 const previewTitle = title.trim() || `${productTitle || copy.preview.fallbackTitle}`
 const previewDescription = description.trim() || copy.preview.fallbackDescription

 return (
 <div className="flex flex-col gap-4">
 <FormField label={copy.fields.seoTitle}>
 <Input value={title} maxLength={120} onChange={(event) => onChange({ seoTitle: event.target.value })} />
 <CharCount value={title} max={60} />
 </FormField>
 <FormField label={copy.fields.seoDescription}>
 <textarea
 rows={3}
 value={description}
 maxLength={320}
 onChange={(event) => onChange({ seoDescription: event.target.value })}
 className={textareaClass}
 />
 <CharCount value={description} max={160} />
 </FormField>
 <FormField label={copy.fields.seoKeywords}>
 <Input value={keywords} onChange={(event) => onChange({ seoKeywords: event.target.value })} />
 </FormField>
 <div className="rounded-lg border border-border p-3">
 <p className="mb-2 flex items-center gap-1.5 text-caption-2-medium uppercase tracking-wide text-muted-foreground">
 <Search className="size-3" />
 {copy.preview.google}
 </p>
 <p className="line-clamp-1 text-body-medium text-blue-800">{previewTitle}</p>
 <p className="text-caption-1-regular text-green-800">{copy.preview.path(handle)}</p>
 <p className="mt-0.5 line-clamp-2 text-caption-1-regular text-muted-foreground">{previewDescription}</p>
 </div>
 </div>
 )
}

function CharCount({ value, max }: { value: string; max: number }) {
 const over = value.length > max
 return (
 <span className={over ? "text-caption-2-medium text-destructive" : "text-caption-2-regular text-muted-foreground"}>
 {value.length} / {max}
 </span>
 )
}
