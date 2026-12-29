"use client"

import { useState } from "react"
import Link from "next/link"
import { Layers, Plus, Tag, Trash2 } from "@/lib/admin/icons"
import { toast } from "sonner"
import { AdminIcon } from "@/components/admin/shared/admin-icon"
import { AdminSegmentedControl } from "@/components/admin/shared/admin-segmented-control"
import { Badge } from "@/components/ui/badge"
import { Input } from "@/components/ui/input"
import { adminRoutes } from "@/config/admin-routes"
import { adminSurface } from "@/lib/admin/ui/surface-classes"
import { catalogCopy } from "@/features/catalog/copy"
import { FormSection } from "../products/form/section"
import { AdminModal, AdminModalBody, AdminModalFooter, AdminModalHeader } from "@/components/admin/shared/admin-modal"
import { createCategoryAction, setCategoryActiveAction } from "@/features/catalog/categories/category-actions"
import type { CategoryFormChild, CategoryFormProduct } from "./category-form"

function slugify(value: string): string {
 return value
 .toLowerCase()
 .trim()
 .replace(/[^a-z0-9]+/g, "-")
 .replace(/^-+|-+$/g, "")
}

const labelClass = "mb-1.5 block text-body-2-medium text-muted-foreground"

const copy = catalogCopy.categories

/** Right rail on the edit screen: the summary, then the subcategories. */
export function CategorySidebar({
 categoryId,
 subcategories,
 products,
 onToggleChild,
 onDeleteChild,
 onAddChild,
}: {
 categoryId?: string
 subcategories: CategoryFormChild[]
 products: CategoryFormProduct[]
 onToggleChild: (child: CategoryFormChild) => void
 onDeleteChild: (child: CategoryFormChild) => void
 onAddChild: (child: CategoryFormChild) => void
}) {
 const [adding, setAdding] = useState(false)
 const [newName, setNewName] = useState("")
 const [newHandle, setNewHandle] = useState("")
 const [handleTouched, setHandleTouched] = useState(false)
 const [newDescription, setNewDescription] = useState("")
 const [newActive, setNewActive] = useState(true)
 const [addingBusy, setAddingBusy] = useState(false)

 function openAdd() {
 setNewName("")
 setNewHandle("")
 setHandleTouched(false)
 setNewDescription("")
 setNewActive(true)
 setAdding(true)
 }

 async function addChild() {
 const name = newName.trim()
 if (!name || !categoryId) return
 setAddingBusy(true)
 const formData = new FormData()
 formData.set("name", name)
 formData.set("handle", newHandle)
 formData.set("description", newDescription)
 formData.set("parentId", categoryId)
 const result = await createCategoryAction(formData)
 if (result.ok && !newActive) await setCategoryActiveAction(result.id, false)
 setAddingBusy(false)
 if (!result.ok) {
 toast.error(result.error)
 return
 }
 onAddChild({ id: result.id, name, handle: result.handle, isActive: newActive })
 setAdding(false)
 toast.success(copy.saved)
 }

 const published = products.filter((product) => product.status === "published").length
 const draft = products.length - published

 return (
 <div className="flex min-w-0 flex-col gap-3">
 <FormSection title={copy.summaryTitle}>
 <div className="flex flex-col gap-2.5">
 <div className="flex items-center justify-between text-body-regular">
 <span className="flex items-center gap-2 text-muted-foreground">
 <AdminIcon icon={Layers} size="xs" />
 {copy.summaryChildren}
 </span>
 <span className="text-body-medium">{subcategories.length}</span>
 </div>
 <div className="flex items-center justify-between text-body-regular">
 <span className="flex items-center gap-2 text-muted-foreground">
 <AdminIcon icon={Tag} size="xs" />
 {copy.summaryProducts}
 </span>
 <span className="text-body-medium">{products.length}</span>
 </div>
 {products.length > 0 ? (
 <div className="flex flex-wrap gap-2">
 <Badge variant="outline">{copy.publishedCount(published)}</Badge>
 {draft > 0 ? <Badge variant="secondary">{copy.draftCount(draft)}</Badge> : null}
 </div>
 ) : null}
 </div>
 </FormSection>

 <FormSection
 title={copy.childrenTitle}
 action={
 <span className="flex items-center gap-2">
 <Badge variant="secondary">{subcategories.length}</Badge>
 <button
 type="button"
 className="inline-flex h-8 items-center gap-1 rounded-md bg-secondary px-3 text-caption-1-medium text-secondary-foreground transition-colors hover:bg-secondary/80"
 onClick={openAdd}
 >
 <AdminIcon icon={Plus} size="xs" />
 {copy.addChild}
 </button>
 </span>
 }
 >
 {subcategories.length === 0 ? (
 <p className="text-body-regular text-muted-foreground">{copy.noChildren}</p>
 ) : (
 <ul className="space-y-1">
 {subcategories.map((child) => (
 <li key={child.id} className="flex items-center justify-between gap-3 rounded-lg px-3 py-2.5 transition-colors hover:bg-muted">
 <div className="min-w-0">
 <p className="truncate text-body-medium">{child.name}</p>
 <p className="font-mono text-caption-1-regular text-muted-foreground">/{child.handle}</p>
 </div>
 <div className="flex shrink-0 items-center gap-1.5">
 <AdminSegmentedControl
 size="sm"
 aria-label={copy.statusLabel}
 value={child.isActive ? "active" : "passive"}
 onChange={() => onToggleChild(child)}
 options={[
 { value: "active", label: copy.storeVisible },
 { value: "passive", label: copy.storeHidden },
 ]}
 />
 <Link
 href={adminRoutes.categoryEdit(child.id)}
 className="px-1 text-caption-1-medium text-muted-foreground hover:text-foreground"
 >
 {copy.edit}
 </Link>
 <button
 type="button"
 className="flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
 aria-label={copy.delete}
 onClick={() => onDeleteChild(child)}
 >
 <AdminIcon icon={Trash2} size="sm" />
 </button>
 </div>
 </li>
 ))}
 </ul>
 )}
 </FormSection>

 {adding ? (
 <AdminModal open onClose={() => setAdding(false)} size="sm">
 <AdminModalHeader title={copy.add} onClose={() => setAdding(false)} />
 <AdminModalBody>
 <div className="space-y-5 pt-4">
 <label className="block">
 <span className={labelClass}>{copy.name} *</span>
 <Input
 autoFocus
 value={newName}
 onChange={(event) => {
 setNewName(event.target.value)
 if (!handleTouched) setNewHandle(slugify(event.target.value))
 }}
 />
 </label>
 <label className="block">
 <span className={labelClass}>{copy.handle}</span>
 <span className="flex items-center gap-2">
 <span className="shrink-0 text-body-2-regular text-muted-foreground">/</span>
 <Input
 value={newHandle}
 onChange={(event) => {
 setNewHandle(event.target.value)
 setHandleTouched(true)
 }}
 className="min-w-0 flex-1"
 />
 </span>
 <span className="mt-1 block text-caption-2-regular text-muted-foreground">{copy.shopPath(newHandle)}</span>
 </label>
 <label className="block">
 <span className={labelClass}>{copy.description}</span>
 <textarea
 value={newDescription}
 onChange={(event) => setNewDescription(event.target.value)}
 placeholder={copy.descriptionPlaceholder}
 rows={3}
 className="w-full resize-none rounded-lg border border-input bg-transparent px-2.5 py-2 text-body-regular outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
 />
 </label>
 <div>
 <span className="mb-1.5 block text-[12px] text-muted-foreground">{copy.summaryStatus}</span>
 <AdminSegmentedControl
 fullWidth
 size="sm"
 className="admin-seg--on-gray"
 aria-label={copy.statusLabel}
 value={newActive ? "active" : "passive"}
 onChange={(value) => setNewActive(value === "active")}
 options={[
 { value: "active", label: copy.storeVisible },
 { value: "passive", label: copy.storeHidden },
 ]}
 />
 </div>
 </div>
 </AdminModalBody>
 <AdminModalFooter>
 <button type="button" className="admin-modal-cancel" onClick={() => setAdding(false)}>
 {copy.cancel}
 </button>
 <button
 type="button"
 className={adminSurface.primaryBtnSm}
 disabled={addingBusy || !newName.trim()}
 onClick={() => void addChild()}
 >
 {copy.create}
 </button>
 </AdminModalFooter>
 </AdminModal>
 ) : null}
 </div>
 )
}
