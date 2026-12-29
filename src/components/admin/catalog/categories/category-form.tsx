"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { MoreHorizontal, Trash2 } from "lucide-react"
import { toast } from "sonner"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { AdminConfirmDialog } from "@/components/admin/shared/admin-confirm-dialog"
import { CategoryStatusMenu } from "./list/status-menu"
import { Input } from "@/components/ui/input"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useAdminCrumb } from "@/components/admin/shared/admin-crumb"
import { adminRoutes } from "@/config/admin-routes"
import { adminSurface } from "@/lib/admin/ui/surface-classes"
import { cn } from "@/lib/utils"
import { catalogCopy } from "@/features/catalog/copy"
import { createCategoryAction, deleteCategoryAction, setCategoryActiveAction, updateCategoryAction } from "@/features/catalog/categories/category-actions"
import { FormField, FormSection, textareaClass } from "../products/form/section"
import { setProductCategoryAction } from "@/features/catalog/categories/category-actions"
import { CategorySidebar } from "./form-cards"
import { CategoryProductsCard } from "./category-products-card"

const copy = catalogCopy.categories

export type CategoryFormCategory = {
  id: string
  name: string
  handle: string
  description: string | null
  parentId: string | null
  isActive: boolean
}

export type CategoryFormChild = { id: string; name: string; handle: string; isActive: boolean }
export type CategoryFormProduct = { id: string; title: string; status: string; thumbnailUrl: string | null }

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
}

const NONE = "__none__"

export function CategoryForm({
  mode,
  categoryId,
  initial,
  parents,
  subcategories: initialChildren,
  products,
}: {
  mode: "create" | "edit"
  categoryId?: string
  initial: CategoryFormCategory | null
  parents: { id: string; name: string }[]
  subcategories: CategoryFormChild[]
  products: CategoryFormProduct[]
}) {
  const router = useRouter()
  const [name, setName] = useState(initial?.name ?? "")
  const [handle, setHandle] = useState(initial?.handle ?? "")
  const [handleTouched, setHandleTouched] = useState(mode === "edit")
  const [description, setDescription] = useState(initial?.description ?? "")
  const [parentId, setParentId] = useState(initial?.parentId ?? "")
  const [isActive, setIsActive] = useState(initial?.isActive ?? true)
  const [children, setChildren] = useState(initialChildren)
 const [categoryProducts, setCategoryProducts] = useState(products)
  const [deleteChild, setDeleteChild] = useState<CategoryFormChild | null>(null)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)

  const parentLocked = mode === "edit" && children.length > 0
  useAdminCrumb(mode === "create" ? copy.add : name.trim() || copy.edit)

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSaving(true)
    const formData = new FormData()
    formData.set("name", name)
    formData.set("handle", handle)
    formData.set("description", description)
    formData.set("parentId", parentId)
    if (isActive) formData.set("isActive", "on")
    if (mode === "create") {
      const result = await createCategoryAction(formData)
      setSaving(false)
      if (!result.ok) {
        toast.error(result.error)
        return
      }
 if (categoryProducts.length > 0) {
 const linked = await Promise.all(
 categoryProducts.map((product) => setProductCategoryAction(product.id, result.id)),
 )
 if (linked.some((entry) => !entry.ok)) toast.error(copy.updateFailed)
 }
 toast.success(copy.saved)
 router.push(adminRoutes.categoryEdit(result.id))
 return
 }
    const result = await updateCategoryAction(categoryId!, formData)
    setSaving(false)
    if (!result.ok) {
      toast.error(result.error)
      return
    }
    toast.success(copy.saved)
    router.refresh()
  }

  async function toggleChild(child: CategoryFormChild) {
    const next = !child.isActive
    setChildren((prev) => prev.map((entry) => (entry.id === child.id ? { ...entry, isActive: next } : entry)))
    const result = await setCategoryActiveAction(child.id, next)
    if (!result.ok) {
      setChildren((prev) => prev.map((entry) => (entry.id === child.id ? { ...entry, isActive: child.isActive } : entry)))
      toast.error(copy.updateFailed)
      return
    }
    toast.success(next ? copy.activatedToast(child.name) : copy.deactivatedToast(child.name))
  }

  async function confirmDeleteChild() {
    if (!deleteChild) return
    setDeleting(true)
    const result = await deleteCategoryAction(deleteChild.id)
    setDeleting(false)
    setDeleteChild(null)
    if (!result.ok) {
      toast.error(result.error)
      return
    }
    setChildren((prev) => prev.filter((entry) => entry.id !== deleteChild.id))
    toast.success(copy.deleted)
  }

  async function removeSelf() {
    if (!categoryId) return
    setDeleting(true)
    const result = await deleteCategoryAction(categoryId)
    setDeleting(false)
    if (!result.ok) {
      toast.error(result.error)
      setConfirmDelete(false)
      return
    }
    toast.success(copy.deleted)
    router.push(adminRoutes.categories)
    router.refresh()
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-6">
<div className="grid items-start gap-3 lg:grid-cols-[minmax(0,1fr)_340px]">
 <div className="flex min-w-0 flex-col gap-3">
          <FormSection
            title={copy.formTitle}
            action={
              <div className="flex items-center gap-2">
                <CategoryStatusMenu isActive={isActive} visible={isActive} onSetActive={setIsActive} />
                {mode === "edit" && categoryId ? (
                  <DropdownMenu>
                    <DropdownMenuTrigger className={cn(adminSurface.outlineBtnSm, "admin-btn-outline--icon")} aria-label={copy.rowActions}>
                      <MoreHorizontal className="size-4" />
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" sideOffset={6} className="w-44 p-1">
                      <DropdownMenuItem variant="destructive" className="gap-2.5 text-[13px]" disabled={deleting} onClick={() => setConfirmDelete(true)}>
                        <Trash2 className="size-3.5" />
                        {copy.delete}
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                ) : null}
                <Link href={adminRoutes.categories} className={adminSurface.outlineBtnSm}>
                  {copy.cancel}
                </Link>
                <button type="submit" className={adminSurface.primaryBtnSm} disabled={saving}>
                  {mode === "create" ? copy.create : copy.save}
                </button>
              </div>
            }
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <FormField label={copy.name} required>
                <Input
                  value={name}
                  onChange={(event) => {
                    setName(event.target.value)
                    if (!handleTouched) setHandle(slugify(event.target.value))
                  }}
                  required
                />
              </FormField>
              <FormField label={copy.handle} hint={`/shop/${handle || "—"}`}>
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
                  {handleTouched && mode === "edit" ? (
                    <button
                      type="button"
                      className="shrink-0 text-caption-1-medium text-muted-foreground hover:text-foreground"
                      onClick={() => {
                        setHandleTouched(false)
                        setHandle(slugify(name))
                      }}
                    >
                      {copy.reset}
                    </button>
                  ) : null}
                </div>
              </FormField>
              <FormField label={copy.description} className="sm:col-span-2">
                <textarea
                  className={cn(textareaClass, "min-h-20 resize-none")}
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  placeholder={copy.descriptionPlaceholder}
                  rows={3}
                />
              </FormField>
              <FormField label={copy.parent} hint={parentLocked ? copy.parentLockedHint : copy.parentHint} className="sm:col-span-2">
                <Select value={parentId || NONE} onValueChange={(value) => setParentId(value === NONE ? "" : (value ?? ""))} disabled={parentLocked}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder={copy.noParent}>
                      {parentId ? (parents.find((parent) => parent.id === parentId)?.name ?? copy.noParent) : copy.noParent}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={NONE}>{copy.noParent}</SelectItem>
                    {parents.map((parent) => (
                      <SelectItem key={parent.id} value={parent.id}>
                        {parent.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </FormField>
            </div>
          </FormSection>

 <CategoryProductsCard
 products={categoryProducts}
 categoryId={categoryId}
 onAddProduct={(product) => setCategoryProducts((prev) => [...prev, product])}
 onRemoveProduct={(productId) => setCategoryProducts((prev) => prev.filter((entry) => entry.id !== productId))}
 />
 </div>

 <CategorySidebar
 categoryId={categoryId}
 subcategories={children}
 products={categoryProducts}
 onToggleChild={(child) => void toggleChild(child)}
 onDeleteChild={setDeleteChild}
 onAddChild={(child) => setChildren((prev) => [...prev, child])}
 />
      </div>

      <AdminConfirmDialog
        open={deleteChild !== null}
        title={copy.deleteTitle}
        description={deleteChild ? copy.deleteDescription(deleteChild.name) : undefined}
        confirmLabel={copy.delete}
        cancelLabel={copy.cancel}
        variant="danger"
        loading={deleting}
        onConfirm={() => void confirmDeleteChild()}
        onCancel={() => setDeleteChild(null)}
      />
      <AdminConfirmDialog
        open={confirmDelete}
        title={copy.deleteTitle}
        description={copy.deleteDescription(name.trim() || copy.edit)}
        confirmLabel={copy.delete}
        cancelLabel={copy.cancel}
        variant="danger"
        loading={deleting}
        onConfirm={() => void removeSelf()}
        onCancel={() => setConfirmDelete(false)}
      />
    </form>
  )
}
