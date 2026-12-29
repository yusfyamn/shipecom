"use client"

import { Link2 as Link2Icon } from "lucide-react"
import { useState } from "react"
import { Plus, Trash2 } from "lucide-react"
import { adminSurface } from "@/lib/admin/ui/surface-classes"
import type { ProductSearchHit } from "@/server/db/catalog/catalog-store"
import { catalogCopy } from "@/features/catalog/copy"
import { ProductPicker } from "@/components/admin/catalog/products/form/product-picker"
import { FormSection } from "@/components/admin/catalog/products/form/section"

const copy = catalogCopy.products

export function RelatedSection({
 ids,
 productId,
 initial,
 onChange,
}: {
 ids: string[]
 productId?: string
 /** Resolved with the page, so the list is there the moment the step opens. */
 initial: ProductSearchHit[]
 onChange: (ids: string[]) => void
}) {
 const [open, setOpen] = useState(false)
 const [products, setProducts] = useState<ProductSearchHit[]>(initial)

 const byId = new Map(products.map((product) => [product.id, product]))
 const shown = ids.flatMap((id) => byId.get(id) ?? [])

 return (
 <FormSection
 icon={Link2Icon} title={copy.sections.related}
 action={
 <button type="button" className={adminSurface.outlineBtnSm} onClick={() => setOpen(true)}>
 <Plus className="size-3.5" />
 {copy.related.add}
 </button>
 }
 >
 {shown.length > 0 ? (
 <ul className="flex flex-col gap-2">
 {shown.map((product) => (
 <li key={product.id} className="flex items-center gap-3 rounded-lg border border-border px-3 py-2">
 <span className="min-w-0 flex-1">
 <span className="block truncate text-body-medium text-foreground">{product.title}</span>
 <span className="block truncate font-mono text-caption-1-regular text-muted-foreground">
 {product.sku || product.handle}
 </span>
 </span>
 <button
 type="button"
 aria-label={copy.related.remove}
 onClick={() => onChange(ids.filter((id) => id !== product.id))}
 className="shrink-0 rounded p-1 text-destructive hover:bg-destructive/10"
 >
 <Trash2 className="size-3.5" />
 </button>
 </li>
 ))}
 </ul>
 ) : (
 <p className="rounded-lg border border-dashed border-border bg-(--bg-base) py-6 text-center text-caption-1-regular text-muted-foreground">{copy.related.empty}</p>
 )}
 <ProductPicker
 open={open}
 title={copy.related.dialogTitle}
 excludeId={productId}
 excludeHandles={shown.map((product) => product.handle)}
 onClose={() => setOpen(false)}
 onPick={(product) => {
 onChange([...ids, product.id])
 setProducts((current) => [...current, product])
 setOpen(false)
 }}
 />
 </FormSection>
 )
}
