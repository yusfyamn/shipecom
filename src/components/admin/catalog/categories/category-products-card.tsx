"use client"

import { useState } from "react"
import Link from "next/link"
import { Plus, Tag, Trash2 } from "@/lib/admin/icons"
import { toast } from "sonner"
import { AdminIcon } from "@/components/admin/shared/admin-icon"
import { Badge } from "@/components/ui/badge"
import { adminRoutes } from "@/config/admin-routes"
import { catalogCopy } from "@/features/catalog/copy"
import { FormSection } from "../products/form/section"
import { StatusBadge } from "../status-badge"
import { setProductCategoryAction } from "@/features/catalog/categories/category-actions"
import { ProductPicker } from "@/components/admin/catalog/products/form/product-picker"
import type { CategoryFormProduct } from "./category-form"

const copy = catalogCopy.categories

/** Products of the category, in the main column like the collection form. */
export function CategoryProductsCard({
 products,
 categoryId,
 onAddProduct,
 onRemoveProduct,
}: {
 products: CategoryFormProduct[]
 categoryId?: string
 onAddProduct: (product: CategoryFormProduct) => void
 onRemoveProduct: (productId: string) => void
}) {
 const [pickerOpen, setPickerOpen] = useState(false)
 const [linking, setLinking] = useState(false)

 async function pickProduct(product: { id: string; title: string; thumbnailUrl: string | null }) {
 if (products.some((entry) => entry.id === product.id)) return
 setPickerOpen(false)
 // A new category has no id yet, so the choice is kept until the form is saved.
 if (!categoryId) {
 onAddProduct({ id: product.id, title: product.title, status: "", thumbnailUrl: product.thumbnailUrl })
 return
 }
 setLinking(true)
 const result = await setProductCategoryAction(product.id, categoryId)
 setLinking(false)
 if (!result.ok) {
 toast.error(copy.updateFailed)
 return
 }
 onAddProduct({ id: product.id, title: product.title, status: "", thumbnailUrl: product.thumbnailUrl })
 toast.success(copy.saved)
 }

 async function removeProduct(productId: string) {
 if (!categoryId) {
 onRemoveProduct(productId)
 return
 }
 setLinking(true)
 const result = await setProductCategoryAction(productId, null)
 setLinking(false)
 if (!result.ok) {
 toast.error(copy.updateFailed)
 return
 }
 onRemoveProduct(productId)
 }

 return (
 <>
 <FormSection
 title={copy.inCategoryTitle}
 action={
 <span className="flex items-center gap-2">
 <Badge variant="secondary">{products.length}</Badge>
 <button
 type="button"
 disabled={linking}
 className="inline-flex h-8 items-center gap-1 rounded-md bg-secondary px-3 text-caption-1-medium text-secondary-foreground transition-colors hover:bg-secondary/80 disabled:opacity-50"
 onClick={() => setPickerOpen(true)}
 >
 <AdminIcon icon={Plus} size="xs" />
 {copy.inCategoryAdd}
 </button>
 </span>
 }
 >
 {products.length === 0 ? (
 <p className="text-body-regular text-muted-foreground">{copy.inCategoryEmpty}</p>
 ) : (
 <ul className="space-y-1">
 {products.map((product) => (
 <li key={product.id}>
 <div className="flex items-center gap-3 rounded-lg px-3 py-2.5 transition-colors hover:bg-muted">
 <Link href={adminRoutes.productEdit(product.id)} className="flex min-w-0 flex-1 items-center gap-3">
 {product.thumbnailUrl ? (
 // eslint-disable-next-line @next/next/no-img-element
 <img src={product.thumbnailUrl} alt="" className="h-9 aspect-[3/4] w-auto shrink-0 rounded-sm border border-border object-cover" />
 ) : (
 <span className="flex h-9 aspect-[3/4] w-auto shrink-0 items-center justify-center rounded-sm bg-muted">
 <AdminIcon icon={Tag} size="xs" className="text-muted-foreground" />
 </span>
 )}
 <span className="min-w-0 flex-1">
 <span className="block truncate text-caption-1-medium">{product.title}</span>
 {product.status ? (
 <StatusBadge status={product.status} />
 ) : (
 <span className="text-caption-2-regular text-muted-foreground">{copy.inCategoryAdded}</span>
 )}
 </span>
 </Link>
 <button
 type="button"
 disabled={linking}
 className="flex size-8 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-50"
 aria-label={copy.inCategoryRemove}
 onClick={() => void removeProduct(product.id)}
 >
 <AdminIcon icon={Trash2} size="sm" />
 </button>
 </div>
 </li>
 ))}
 </ul>
 )}
 </FormSection>
 <ProductPicker
 open={pickerOpen}
 title={copy.inCategoryAdd}
 excludeHandles={[]}
 excludeIds={products.map((product) => product.id)}
 onPick={(product) => void pickProduct(product)}
 onClose={() => setPickerOpen(false)}
 />
 </>
 )
}
