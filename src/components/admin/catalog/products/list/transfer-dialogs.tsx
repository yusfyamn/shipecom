"use client"

import { useState } from "react"
import { Download, Loader2, Upload } from "@/lib/admin/icons"
import { toast } from "sonner"
import { AdminModal, AdminModalBody, AdminModalFooter, AdminModalHeader } from "@/components/admin/shared/admin-modal"
import { adminSurface } from "@/lib/admin/ui/surface-classes"
import { catalogCopy } from "@/features/catalog/copy"
import { exportProductsCsv, importProductsCsv } from "@/features/catalog/products/product-transfer-actions"

const copy = catalogCopy.products

export function ProductExportDialog({
 open,
 ids,
 onClose,
}: {
 open: boolean
 ids: string[]
 onClose: () => void
}) {
 const [busy, setBusy] = useState(false)

 async function run() {
 setBusy(true)
 const csv = await exportProductsCsv(ids)
 const blob = new Blob([csv], { type: "text/csv;charset=utf-8" })
 const url = URL.createObjectURL(blob)
 const link = document.createElement("a")
 link.href = url
 link.download = "shipecom-products.csv"
 document.body.appendChild(link)
 link.click()
 link.remove()
 URL.revokeObjectURL(url)
 setBusy(false)
 toast.success(copy.exported)
 onClose()
 }

 return (
 <AdminModal open={open} onClose={onClose} size="sm">
 <AdminModalHeader
 title={
 <span className="inline-flex items-center gap-2">
 <Download className="size-4 shrink-0" />
 {copy.export}
 </span>
 }
 onClose={onClose}
 />
 <AdminModalBody>
 <p className="text-body-regular text-muted-foreground">
 {ids.length > 0 ? copy.exportSelected(ids.length) : copy.exportAll}
 </p>
 </AdminModalBody>
 <AdminModalFooter>
 <button type="button" className="admin-modal-cancel" onClick={onClose}>
 {copy.cancel}
 </button>
 <button type="button" className={adminSurface.primaryBtnSm} disabled={busy} onClick={() => void run()}>
 {busy ? <Loader2 className="size-3.5 shrink-0 animate-spin" /> : <Download className="size-3.5 shrink-0" />}
 {copy.export}
 </button>
 </AdminModalFooter>
 </AdminModal>
 )
}

export function ProductImportDialog({
 open,
 onClose,
 onImported,
}: {
 open: boolean
 onClose: () => void
 onImported: () => void
}) {
 const [file, setFile] = useState<File | null>(null)
 const [busy, setBusy] = useState(false)

 async function run() {
 if (!file) return
 setBusy(true)
 const result = await importProductsCsv(await file.text())
 setBusy(false)
 if (!result.ok) {
 toast.error(copy.importEmpty)
 return
 }
 toast.success(copy.imported(result.created, result.updated))
 setFile(null)
 onImported()
 onClose()
 }

 return (
 <AdminModal open={open} onClose={onClose} size="sm">
 <AdminModalHeader
 title={
 <span className="inline-flex items-center gap-2">
 <Upload className="size-4 shrink-0" />
 {copy.import}
 </span>
 }
 onClose={onClose}
 />
 <AdminModalBody>
 <p className="mb-3 text-body-regular text-muted-foreground">{copy.importHint}</p>
 <input
 type="file"
 accept=".csv,text/csv"
 className="block w-full rounded-lg bg-(--bg-base) px-2 py-1.5 text-caption-1-regular shadow-[var(--admin-field-ring)] file:mr-3 file:border-0 file:bg-transparent file:text-caption-1-medium"
 onChange={(event) => setFile(event.target.files?.[0] ?? null)}
 />
 </AdminModalBody>
 <AdminModalFooter>
 <button type="button" className="admin-modal-cancel" onClick={onClose}>
 {copy.cancel}
 </button>
 <button
 type="button"
 className={adminSurface.primaryBtnSm}
 disabled={busy || !file}
 onClick={() => void run()}
 >
 {busy ? <Loader2 className="size-3.5 shrink-0 animate-spin" /> : <Upload className="size-3.5 shrink-0" />}
 {copy.import}
 </button>
 </AdminModalFooter>
 </AdminModal>
 )
}
