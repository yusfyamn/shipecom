"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { Plus, Tag, Trash2 } from "@/lib/admin/icons"
import { MoreHorizontal } from "lucide-react"
import { toast } from "sonner"
import { AdminConfirmDialog } from "@/components/admin/shared/admin-confirm-dialog"
import { AdminIcon } from "@/components/admin/shared/admin-icon"
import {
 DropdownMenu,
 DropdownMenuContent,
 DropdownMenuItem,
 DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { cn } from "@/lib/utils"
import { Badge } from "@/components/ui/badge"
import { CollectionStatusMenu } from "./list/status-menu"
import { Input } from "@/components/ui/input"
import { useAdminCrumb } from "@/components/admin/shared/admin-crumb"
import { adminRoutes } from "@/config/admin-routes"
import { adminSurface } from "@/lib/admin/ui/surface-classes"
import { catalogCopy } from "@/features/catalog/copy"
import { createCollectionAction, deleteCollectionAction, setCollectionProductsAction, updateCollectionAction } from "@/features/catalog/collections/actions"
import { ProductPicker } from "@/components/admin/catalog/products/form/product-picker"
import { StatusBadge } from "@/components/admin/catalog/status-badge"
import { FormField, FormSection } from "../products/form/section"

const copy = catalogCopy.collections

export type CollectionFormProduct = {
 id: string
 title: string
 status: string
 thumbnailUrl: string | null
}

function slugify(value: string): string {
 return value
 .toLowerCase()
 .trim()
 .replace(/[^a-z0-9]+/g, "-")
 .replace(/^-+|-+$/g, "")
}

export function CollectionForm({
 mode,
 collectionId,
 initial,
 products: initialProducts,
}: {
 mode: "create" | "edit"
 collectionId?: string
 initial: { id: string; title: string; handle: string; isActive: boolean }
 products: CollectionFormProduct[]
}) {
 const router = useRouter()
 const [title, setTitle] = useState(initial.title)
 const [handle, setHandle] = useState(initial.handle)
 const [handleTouched, setHandleTouched] = useState(mode === "edit")
 const [isActive, setIsActive] = useState(initial.isActive)
 const [products, setProducts] = useState(initialProducts)
 const [pickerOpen, setPickerOpen] = useState(false)
 const [saving, setSaving] = useState(false)
 const [linking, setLinking] = useState(false)
 const [confirmDelete, setConfirmDelete] = useState(false)
 const [deleting, setDeleting] = useState(false)
 useAdminCrumb(mode === "create" ? copy.add : title.trim() || copy.edit)

 async function submit(event: React.FormEvent<HTMLFormElement>) {
 event.preventDefault()
 setSaving(true)
 const formData = new FormData()
 formData.set("title", title)
 formData.set("handle", handle)
 if (isActive) formData.set("isActive", "on")
 if (mode === "create") {
 const result = await createCollectionAction(formData)
 if (result.ok && products.length > 0) {
 const linked = await setCollectionProductsAction(result.id, products.map((product) => product.id))
 if (!linked.ok) toast.error(copy.updateFailed)
 }
 setSaving(false)
 if (!result.ok) {
 toast.error(result.error)
 return
 }
 toast.success(copy.saved)
 router.push(adminRoutes.collectionEdit(result.id))
 return
 }
 const result = await updateCollectionAction(collectionId!, formData)
 setSaving(false)
 if (!result.ok) {
 toast.error(result.error)
 return
 }
 toast.success(copy.saved)
 router.refresh()
 }

 async function addProduct(product: { id: string; title: string; thumbnailUrl: string | null }) {
 if (products.some((entry) => entry.id === product.id)) return
 const next = [...products, { id: product.id, title: product.title, status: "", thumbnailUrl: product.thumbnailUrl }]
 setProducts(next)
 setPickerOpen(false)
 // A new collection has no id yet, so the choice is kept until the form is saved.
 if (!collectionId) return
 setLinking(true)
 const result = await setCollectionProductsAction(collectionId, next.map((entry) => entry.id))
 setLinking(false)
 if (!result.ok) {
 setProducts(products)
 toast.error(copy.updateFailed)
 return
 }
 toast.success(copy.saved)
 }

 async function removeProduct(productId: string) {
 const previous = products
 const next = products.filter((entry) => entry.id !== productId)
 setProducts(next)
 if (!collectionId) return
 setLinking(true)
 const result = await setCollectionProductsAction(collectionId, next.map((entry) => entry.id))
 setLinking(false)
 if (!result.ok) {
 setProducts(previous)
 toast.error(copy.updateFailed)
 }
 }

 async function removeCollection() {
 if (!collectionId) return
 setDeleting(true)
 const result = await deleteCollectionAction(collectionId)
 setDeleting(false)
 if (!result.ok) {
 toast.error(copy.updateFailed)
 setConfirmDelete(false)
 return
 }
 toast.success(copy.deleted)
 router.push(adminRoutes.collections)
 router.refresh()
 }

 return (
 <form onSubmit={submit} className="flex flex-col gap-6">
 <div className="flex min-w-0 flex-col gap-3">
 <FormSection
 title={copy.formTitle}
 action={
 <div className="flex items-center gap-2">
 <CollectionStatusMenu isActive={isActive} onSetActive={setIsActive} />
 {mode === "edit" && collectionId ? (
 <DropdownMenu>
 <DropdownMenuTrigger className={cn(adminSurface.outlineBtnSm, "admin-btn-outline--icon")} aria-label={copy.rowActions}>
 <MoreHorizontal className="size-4" />
 </DropdownMenuTrigger>
 <DropdownMenuContent align="end" sideOffset={6} className="w-44 p-1">
 <DropdownMenuItem variant="destructive" className="gap-2.5 text-[13px]" disabled={deleting} onClick={() => setConfirmDelete(true)}>
 <AdminIcon icon={Trash2} size="xs" />
 {copy.delete}
 </DropdownMenuItem>
 </DropdownMenuContent>
 </DropdownMenu>
 ) : null}
 <Link href={adminRoutes.collections} className={adminSurface.outlineBtnSm}>
 {copy.cancel}
 </Link>
 <button type="submit" className={adminSurface.primaryBtnSm} disabled={saving}>
 {mode === "create" ? copy.create : copy.save}
 </button>
 </div>
 }
 >
 <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
 <FormField label={copy.title} required>
 <Input
 value={title}
 onChange={(event) => {
 setTitle(event.target.value)
 if (!handleTouched) setHandle(slugify(event.target.value))
 }}
 required
 />
 </FormField>
 <FormField label={copy.handle} hint={copy.handleHint}>
 <div className="flex items-center gap-2">
 <span className="shrink-0 text-body-2-regular text-muted-foreground">/</span>
 <Input
 value={handle}
 onChange={(event) => {
 setHandle(event.target.value)
 setHandleTouched(true)
 }}
 className="min-w-0 flex-1"
 />
 </div>
 </FormField>
 </div>
 </FormSection>

 <FormSection
 title={copy.productsTitle}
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
 {copy.productsAdd}
 </button>
 </span>
 }
 >
 {products.length === 0 ? (
 <p className="text-body-regular text-muted-foreground">{copy.productsEmpty}</p>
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
 <span className="text-caption-2-regular text-muted-foreground">{copy.productsAdded}</span>
 )}
 </span>
 </Link>
 <button
 type="button"
 disabled={linking}
 className="flex size-8 shrink-0 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground disabled:opacity-50"
 aria-label={copy.productsRemove}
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
 </div>

 <ProductPicker
 open={pickerOpen}
 title={copy.productsAdd}
 excludeHandles={[]}
 excludeIds={products.map((product) => product.id)}
 onPick={(product) => void addProduct(product)}
 onClose={() => setPickerOpen(false)}
 />
 <AdminConfirmDialog
 open={confirmDelete}
 title={copy.deleteTitle}
 description={copy.deleteDescription(title.trim() || copy.edit)}
 confirmLabel={copy.delete}
 cancelLabel={copy.cancel}
 variant="danger"
 loading={deleting}
 onConfirm={() => void removeCollection()}
 onCancel={() => setConfirmDelete(false)}
 />
 </form>
 )
}
