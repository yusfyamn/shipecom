"use client"

import { Layers as LayersIcon } from "lucide-react"
import { useState } from "react"
import { ChevronDown, ChevronUp, Plus, Trash2 } from "lucide-react"
import { adminSurface } from "@/lib/admin/ui/surface-classes"
import { catalogCopy } from "@/features/catalog/copy"
import { optionSummary, type ProductOptionLabels, type VariantMember } from "@/features/catalog/products/product-form-model"
import { OptionFields } from "@/components/admin/catalog/products/form/options"
import { ProductPicker } from "@/components/admin/catalog/products/form/product-picker"
import { FormSection } from "@/components/admin/catalog/products/form/section"

const copy = catalogCopy.products

export function VariantsSection({
 handle,
 title,
 self,
 members,
 onSelfChange,
 onChange,
}: {
 handle: string
 title: string
 self: ProductOptionLabels
 members: VariantMember[]
 onSelfChange: (labels: ProductOptionLabels) => void
 onChange: (members: VariantMember[]) => void
}) {
 const [open, setOpen] = useState(false)

 return (
 <FormSection
 icon={LayersIcon} title={copy.sections.variants}
 action={
 <button type="button" className={adminSurface.outlineBtnSm} onClick={() => setOpen(true)}>
 <Plus className="size-3.5" />
 {copy.variants.add}
 </button>
 }
 >
 {members.length > 0 ? (
 <div className="flex flex-col gap-2">
 <MemberRow
 name={title || handle || copy.thisProduct}
 labels={self}
 self
 summary={optionSummary(self)}
 onChange={(patch) => onSelfChange({ ...self, ...patch })}
 />
 {members.map((member, index) => (
 <MemberRow
 key={member.handle}
 name={member.title || member.handle}
 labels={member}
 summary={optionSummary(member)}
 canMoveUp={index > 0}
 canMoveDown={index < members.length - 1}
 onMoveUp={() => move(members, index, index - 1, onChange)}
 onMoveDown={() => move(members, index, index + 1, onChange)}
 onChange={(patch) =>
 onChange(members.map((item, i) => (i === index ? { ...item, ...patch } : item)))
 }
 onRemove={() => onChange(members.filter((_, i) => i !== index))}
 />
 ))}
 </div>
 ) : (
 <div className="flex flex-col items-center gap-1 rounded-lg border border-dashed border-border bg-(--bg-base) py-6 text-center">
 <p className="text-body-regular text-muted-foreground">{copy.variants.empty}</p>
 <p className="text-caption-1-regular text-muted-foreground">{copy.variants.emptyHint}</p>
 </div>
 )}
 <ProductPicker
 open={open}
 title={copy.variants.dialogTitle}
 excludeHandles={[handle, ...members.map((member) => member.handle)]}
 onClose={() => setOpen(false)}
 onPick={(product) => {
 onChange([...members, { handle: product.handle, title: product.title, color: "", size: "", material: "", style: "" }])
 setOpen(false)
 }}
 />
 </FormSection>
 )
}

function move(
 members: VariantMember[],
 from: number,
 to: number,
 onChange: (members: VariantMember[]) => void,
) {
 const next = [...members]
 const [moved] = next.splice(from, 1)
 if (moved) next.splice(to, 0, moved)
 onChange(next)
}

function MemberRow({
 name,
 labels,
 summary,
 self = false,
 canMoveUp,
 canMoveDown,
 onMoveUp,
 onMoveDown,
 onChange,
 onRemove,
}: {
 name: string
 labels: ProductOptionLabels
 summary: string
 self?: boolean
 canMoveUp?: boolean
 canMoveDown?: boolean
 onMoveUp?: () => void
 onMoveDown?: () => void
 onChange: (patch: Partial<ProductOptionLabels>) => void
 onRemove?: () => void
}) {
 return (
 <div className="flex flex-col gap-2 rounded-lg border border-border p-3">
 <div className="flex items-center gap-2">
 {self ? null : (
 <span className="flex shrink-0 flex-col">
 <button type="button" aria-label={copy.variants.moveUp} disabled={!canMoveUp} onClick={onMoveUp} className="text-muted-foreground disabled:opacity-30">
 <ChevronUp className="size-4" />
 </button>
 <button type="button" aria-label={copy.variants.moveDown} disabled={!canMoveDown} onClick={onMoveDown} className="text-muted-foreground disabled:opacity-30">
 <ChevronDown className="size-4" />
 </button>
 </span>
 )}
 <div className="min-w-0 flex-1">
 <p className="truncate text-body-medium text-foreground">{name}</p>
 {summary ? (
 <p className="text-caption-1-regular text-muted-foreground">
 {copy.variants.summary}: {summary}
 </p>
 ) : null}
 </div>
 {self ? (
 <span className="shrink-0 rounded bg-blue-100 px-1.5 py-0.5 text-caption-2-medium text-blue-700">
 {copy.thisProduct}
 </span>
 ) : (
 <button type="button" aria-label={copy.variants.remove} onClick={onRemove} className="shrink-0 rounded p-1 text-destructive hover:bg-destructive/10">
 <Trash2 className="size-3.5" />
 </button>
 )}
 </div>
 <OptionFields labels={labels} onChange={onChange} />
 </div>
 )
}
