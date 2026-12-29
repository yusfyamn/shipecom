"use client"

import { useState } from "react"
import { Loader2, Upload } from "@/lib/admin/icons"
import { toast } from "sonner"
import { AdminModal, AdminModalBody, AdminModalFooter, AdminModalHeader } from "@/components/admin/shared/admin-modal"
import { adminSurface } from "@/lib/admin/ui/surface-classes"
import { catalogCopy } from "@/features/catalog/copy"
import { parseCategoriesCsv } from "@/features/catalog/categories/category-tree"
import { importCategoriesAction } from "@/features/catalog/categories/category-actions"

const copy = catalogCopy.categories

export function CategoryImportDialog({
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
    const rows = parseCategoriesCsv(await file.text())
    if (rows.length === 0) {
      setBusy(false)
      toast.error(copy.importEmpty)
      return
    }
    const result = await importCategoriesAction(rows)
    setBusy(false)
    toast.success(copy.imported(result.created, result.skipped))
    setFile(null)
    onImported()
    onClose()
  }

  if (!open) return null
  return (
    <AdminModal open onClose={onClose} size="sm">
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
        <button type="button" className={adminSurface.primaryBtnSm} disabled={busy || !file} onClick={() => void run()}>
          {busy ? <Loader2 className="size-3.5 shrink-0 animate-spin" /> : <Upload className="size-3.5 shrink-0" />}
          {copy.import}
        </button>
      </AdminModalFooter>
    </AdminModal>
  )
}
