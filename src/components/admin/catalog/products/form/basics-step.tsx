"use client"

import { Images as ImagesIcon, Package as PackageIcon } from "lucide-react"
import { ChevronDown } from "lucide-react"
import { Input } from "@/components/ui/input"
import {
 Select,
 SelectContent,
 SelectItem,
 SelectTrigger,
 SelectValue,
} from "@/components/ui/select"
import { cn } from "@/lib/utils"
import { catalogCopy } from "@/features/catalog/copy"
import type { ProductFormValues } from "@/features/catalog/products/product-form-model"
import { AdminSelectBox } from "@/components/admin/shared/admin-select-box"
import { ImageList } from "@/components/admin/catalog/products/form/images"
import { FormField, FormSection, textareaClass } from "@/components/admin/catalog/products/form/section"
import { type CategoryOption, type CollectionOption, type FormChange } from "@/components/admin/catalog/products/form/steps"

const copy = catalogCopy.products

export function BasicsStep({
 mode,
 values,
 categories,
 collections,
 categoryOpen,
 errors,
 onChange,
 onRegenerateHandle,
 onCategoryOpen,
 uploadsOn,
}: {
 mode: "create" | "edit"
 values: ProductFormValues
 categories: CategoryOption[]
 collections: CollectionOption[]
 categoryOpen: boolean
 errors: Record<string, string>
 onChange: FormChange
 onRegenerateHandle: () => void
 onCategoryOpen: (open: boolean) => void
 uploadsOn: boolean
}) {
 const category = categories.find((item) => item.id === values.categoryId)
 return (
 <div className="flex flex-col gap-3">
 <FormSection icon={ImagesIcon} title={copy.sections.images}>
 <ImageList
 urls={values.imageUrls}
 videoUrl={values.videoUrl}
 uploadsOn={uploadsOn}
 onChange={(urls) => onChange("imageUrls", urls)}
 onVideoChange={(url) => onChange("videoUrl", url)}
 />
 </FormSection>
 <FormSection icon={PackageIcon} title={copy.sections.basics}>
 <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
 <FormField label={copy.fields.title} required error={errors.title} className="md:col-span-2">
 <Input className="h-9 px-3" aria-invalid={Boolean(errors.title)} value={values.title} onChange={(event) => onChange("title", event.target.value)} />
 </FormField>
 <CollectionField value={values.collectionId} collections={collections} onChange={onChange} />
 <HandleField mode={mode} handle={values.handle} error={errors.handle} onRegenerate={onRegenerateHandle} />
 <FormField label={copy.fields.description} hint={copy.fields.descriptionHint} className="md:col-span-2">
 <textarea rows={5} value={values.description} onChange={(event) => onChange("description", event.target.value)} className={cn(textareaClass, "min-h-28 resize-y px-3 py-2 leading-relaxed")} />
 </FormField>
 <CategoryPicker
 categories={categories}
 selected={category}
 open={categoryOpen}
 onOpen={onCategoryOpen}
 onChange={onChange}
 />
 </div>
 </FormSection>
 </div>
 )
}

function CollectionField({
 value,
 collections,
 onChange,
}: {
 value: string
 collections: CollectionOption[]
 onChange: FormChange
}) {
 return (
 <FormField label={copy.fields.collection} className="md:col-span-2">
 <Select value={value || "none"} onValueChange={(next) => onChange("collectionId", !next || next === "none" ? "" : next)}>
 <SelectTrigger className="h-9 w-full px-3">
 <SelectValue>{collections.find((item) => item.id === value)?.title ?? copy.none}</SelectValue>
 </SelectTrigger>
 <SelectContent>
 <SelectItem value="none">{copy.none}</SelectItem>
 {collections.map((item) => (
 <SelectItem key={item.id} value={item.id}>{item.title}</SelectItem>
 ))}
 </SelectContent>
 </Select>
 </FormField>
 )
}

function HandleField({
 mode,
 handle,
 error,
 onRegenerate,
}: {
 mode: "create" | "edit"
 handle: string
 error?: string
 onRegenerate: () => void
}) {
 return (
 <div className="md:col-span-2">
 <div className="mb-1.5 flex items-center justify-between">
 <span className="text-caption-1-medium text-foreground">{copy.fields.handle}</span>
 {mode === "edit" ? (
 <button type="button" className="text-caption-1-regular text-muted-foreground hover:text-foreground" onClick={onRegenerate}>
 {copy.fields.regenerate}
 </button>
 ) : null}
 </div>
 <div className="flex items-center gap-2 rounded-lg border border-border px-3 py-2 font-mono text-body-regular text-muted-foreground">
 <span>/</span>
 <span className="flex-1 truncate">{handle || "product-url"}</span>
 </div>
 {error ? <span className="text-caption-1-regular text-destructive">{error}</span> : null}
 </div>
 )
}

function CategoryPicker({
 categories,
 selected,
 open,
 onOpen,
 onChange,
}: {
 categories: CategoryOption[]
 selected: CategoryOption | undefined
 open: boolean
 onOpen: (open: boolean) => void
 onChange: FormChange
}) {
 return (
 <div className="admin-category-picker overflow-hidden rounded-lg bg-(--admin-field-bg) shadow-[var(--admin-field-ring)] md:col-span-2">
 <button type="button" aria-expanded={open} className="flex h-9 w-full items-center justify-between px-3" onClick={() => onOpen(!open)}>
 <span className="flex items-center gap-2 text-body-regular">
 {copy.fields.category}
 {selected ? <span className="text-muted-foreground">{selected.name}</span> : null}
 </span>
 <ChevronDown className={cn("size-4 text-muted-foreground transition-transform duration-150", open && "rotate-180")} />
 </button>
 <div className={cn("grid transition-[grid-template-rows] duration-150 ease-out", open ? "grid-rows-[1fr]" : "grid-rows-[0fr]")}>
 <div className="min-h-0 overflow-hidden">
 <div className="flex flex-col border-t border-border py-1">
 <button type="button" className="flex items-center gap-2 px-3 py-1.5 text-left text-body-regular transition-colors hover:bg-(--bg-base-hover)" onClick={() => onChange("categoryId", "")}>
 <AdminSelectBox checked={!selected} />
 {copy.none}
 </button>
 {categories.map((item) => (
 <button
 key={item.id}
 type="button"
 className="flex items-center gap-2 px-3 py-1.5 text-left text-body-regular transition-colors hover:bg-(--bg-base-hover)"
 style={item.parentId ? { paddingLeft: 28 } : undefined}
 onClick={() => onChange("categoryId", item.id)}
 >
 <AdminSelectBox checked={item.id === selected?.id} />
 {item.name}
 </button>
 ))}
 </div>
 </div>
 </div>
 </div>
 )
}
