"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Archive, MoreHorizontal, Trash2 } from "lucide-react"
import { toast } from "sonner"
import { AdminConfirmDialog } from "@/components/admin/shared/admin-confirm-dialog"
import { AdminSegmentedControl } from "@/components/admin/shared/admin-segmented-control"
import {
 DropdownMenu,
 DropdownMenuContent,
 DropdownMenuItem,
 DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { useAdminCrumb } from "@/components/admin/shared/admin-crumb"
import { adminRoutes } from "@/config/admin-routes"
import { adminSurface } from "@/lib/admin/ui/surface-classes"
import { cn } from "@/lib/utils"
import { catalogCopy } from "@/features/catalog/copy"
import { archiveProductAction, createProductAction, updateProductAction } from "@/features/catalog/products/product-actions"
import { deleteProductsAction } from "@/features/catalog/products/product-transfer-actions"
import { slugifyHandle, type ProductFormValues } from "@/features/catalog/products/product-form-model"
import { StepBody, type CategoryOption, type CollectionOption, type StepId } from "@/components/admin/catalog/products/form/steps"
import { ProductSummary } from "@/components/admin/catalog/products/form/summary"
import type { ProductSearchHit } from "@/server/db/catalog/catalog-store"

const copy = catalogCopy.products

const STEPS: { id: StepId; label: string }[] = [
 { id: "basics", label: copy.steps[0] },
 { id: "pricing", label: copy.steps[1] },
 { id: "seo", label: copy.steps[2] },
 { id: "relations", label: copy.steps[3] },
 { id: "content", label: copy.steps[4] },
]

export function ProductForm({
 mode,
 productId,
 initial,
 categories,
 collections,
 relatedProducts,
 uploadsOn,
}: {
 mode: "create" | "edit"
 productId?: string
 initial: ProductFormValues
 categories: CategoryOption[]
 collections: CollectionOption[]
 relatedProducts: ProductSearchHit[]
 uploadsOn: boolean
}) {
 const router = useRouter()
 const [values, setValues] = useState(initial)
 const [handleTouched, setHandleTouched] = useState(mode === "edit")
 const [step, setStep] = useState<StepId>("basics")
 const [categoryOpen, setCategoryOpen] = useState(false)
 const [errors, setErrors] = useState<Record<string, string>>({})
 const [saving, setSaving] = useState(false)
 const [saved, setSaved] = useState(false)
 const [archiving, setArchiving] = useState(false)
 const [confirmDelete, setConfirmDelete] = useState(false)

 function set<K extends keyof ProductFormValues>(key: K, value: ProductFormValues[K]) {
 setValues((current) => {
 const next = { ...current, [key]: value }
 if (key === "title" && !handleTouched) next.handle = slugifyHandle(String(value))
 if (key === "handle") setHandleTouched(true)
 return next
 })
 }

 async function submit(status?: ProductFormValues["status"]) {
 const next = status ? { ...values, status } : values
 if (status) set("status", status)
 setSaving(true)
 setErrors({})
 const result =
 mode === "create" ? await createProductAction(next) : await updateProductAction(productId!, next)
 setSaving(false)
 if (!result.ok) {
 setErrors(result.fields)
 toast.error(Object.values(result.fields)[0] ?? copy.notFound)
 return
 }
 if (mode === "create") {
 router.push(adminRoutes.productEdit(result.id))
 router.refresh()
 return
 }
 setSaved(true)
 toast.success(copy.saved)
 setTimeout(() => setSaved(false), 2000)
 }

 async function archive() {
 if (!productId) return
 setArchiving(true)
 const result = await archiveProductAction(productId)
 setArchiving(false)
 if (!result.ok) {
 toast.error(copy.notFound)
 return
 }
 toast.success(copy.archived)
 router.push(adminRoutes.products)
 router.refresh()
 }

 async function remove() {
 if (!productId) return
 setArchiving(true)
 const result = await deleteProductsAction([productId])
 setArchiving(false)
 setConfirmDelete(false)
 if (result.count === 0) {
 toast.error(copy.notFound)
 return
 }
 toast.success(copy.deletedToast)
 router.push(adminRoutes.products)
 router.refresh()
 }

 const stepIndex = STEPS.findIndex((item) => item.id === step)
 useAdminCrumb(mode === "create" ? copy.create : values.title.trim() || copy.edit)
 const submitLabel = saving ? copy.saving : saved ? copy.saved : copy.save

 const actions = (
 <div className="flex items-center justify-end gap-2">
 {values.status === "published" ? (
 <button
 type="button"
 className={adminSurface.outlineBtnSm}
 disabled={saving}
 onClick={() => void submit("draft")}
 >
 {copy.setDraft}
 </button>
 ) : (
 <button
 type="button"
 className={adminSurface.outlineBtnSm}
 disabled={saving}
 onClick={() => void submit("published")}
 >
 {copy.publish}
 </button>
 )}
 <DropdownMenu>
 <DropdownMenuTrigger className={cn(adminSurface.outlineBtnSm, "admin-btn-outline--icon")} aria-label={copy.moreActions}>
 <MoreHorizontal className="size-4" />
 </DropdownMenuTrigger>
 <DropdownMenuContent align="end" sideOffset={6} className="w-44 p-1">
 <DropdownMenuItem
 className="gap-2.5 text-[13px]"
 onClick={() => {
 set("status", values.status === "published" ? "draft" : "published")
 toast.message(values.status === "published" ? copy.draftHint : copy.publishHint)
 }}
 >
 {values.status === "published" ? copy.setDraft : copy.publish}
 </DropdownMenuItem>
 {productId ? (
 <>
 <DropdownMenuItem className="gap-2.5 text-[13px]" disabled={archiving} onClick={() => void archive()}>
 <Archive className="size-3.5" />
 {archiving ? copy.archiving : copy.archive}
 </DropdownMenuItem>
 <DropdownMenuItem
 variant="destructive"
 className="gap-2.5 text-[13px]"
 disabled={archiving}
 onClick={() => setConfirmDelete(true)}
 >
 <Trash2 className="size-3.5" />
 {copy.deleteSelected}
 </DropdownMenuItem>
 </>
 ) : null}
 </DropdownMenuContent>
 </DropdownMenu>
 <button
 type="button"
 className={cn(adminSurface.primaryBtnSm, saved && adminSurface.primaryBtnSuccess)}
 disabled={saving || saved}
 title={mode === "create" ? copy.firstSaveHint : undefined}
 onClick={() => void submit()}
 >
 {submitLabel}
 </button>
 </div>
 )

 return (
 <div className="flex flex-col gap-6">
 <div className="flex flex-wrap items-center justify-between gap-4">
 <h1 className="min-w-0 truncate text-xl font-semibold tracking-tight">
 {mode === "create" ? copy.create : values.title.trim() || copy.edit}
 </h1>
 <AdminSegmentedControl
 className="admin-product-form-steps min-w-0 max-w-full"
 size="lg"
 aria-label={copy.stepsLabel}
 value={step}
 onChange={setStep}
 options={STEPS.map((item) => ({ value: item.id, label: item.label }))}
 />
 </div>
 <div className="grid min-w-0 items-start gap-4 xl:grid-cols-[minmax(0,1fr)_22rem]">
 <div className="flex min-w-0 flex-col gap-4">
 <StepBody
 step={step}
 mode={mode}
 values={values}
 categories={categories}
 collections={collections}
 categoryOpen={categoryOpen}
 errors={errors}
 productId={productId}
 relatedProducts={relatedProducts}
 uploadsOn={uploadsOn}
 onChange={set}
 onRegenerateHandle={() => set("handle", slugifyHandle(values.title))}
 onCategoryOpen={setCategoryOpen}
 />
 <div className="flex items-center justify-between">
 <button
 type="button"
 className={cn(adminSurface.outlineBtnSm, "admin-form-step-btn")}
 disabled={stepIndex === 0}
 onClick={() => stepIndex > 0 && setStep(STEPS[stepIndex - 1]!.id)}
 >
 {copy.previous}
 </button>
 {stepIndex < STEPS.length - 1 ? (
 <button
 type="button"
 className={cn(adminSurface.outlineBtnSm, "admin-form-step-btn")}
 onClick={() => setStep(STEPS[stepIndex + 1]!.id)}
 >
 {copy.next}
 </button>
 ) : null}
 </div>
 </div>
 <ProductSummary values={values} collections={collections} categories={categories} actions={actions} />
 </div>
 <AdminConfirmDialog
 open={confirmDelete}
 title={copy.deleteTitle}
 description={copy.deleteDescription(1)}
 confirmLabel={copy.deleteSelected}
 cancelLabel={copy.cancel}
 variant="danger"
 loading={archiving}
 onConfirm={() => void remove()}
 onCancel={() => setConfirmDelete(false)}
 />
 </div>
 )
}

