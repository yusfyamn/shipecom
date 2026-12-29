"use client"

import { useState } from "react"
import { Download, Loader2 } from "@/lib/admin/icons"
import { toast } from "sonner"
import { AdminModal, AdminModalBody, AdminModalFooter, AdminModalHeader } from "@/components/admin/shared/admin-modal"
import { AdminSegmentedControl } from "@/components/admin/shared/admin-segmented-control"
import { ORDER_EXPORT_FIELDS, type ExportFormat } from "@/features/orders/export-fields"
import { adminSurface } from "@/lib/admin/ui/ui-classes"
import { DEFAULT_EXPORT_FIELD_KEYS, EXPORT_FORMAT_OPTIONS } from "./constants"
import { ExportFieldPicker } from "./export-field-picker"
import { runOrderExport, type OrderExportFilters } from "./run-order-export"
import { orderCopy as copy } from "@/features/orders/copy"

type Props = {
  open: boolean
  onClose: () => void
  filters: OrderExportFilters
  selectedIds?: string[]
}

export function AdminOrderExportDialog({ open, onClose, filters, selectedIds = [] }: Props) {
  const [format, setFormat] = useState<ExportFormat>("xlsx")
  const [exporting, setExporting] = useState(false)
  const [selectedFields, setSelectedFields] = useState<Set<string>>(() => new Set(DEFAULT_EXPORT_FIELD_KEYS))

  const toggleField = (key: string) => {
    setSelectedFields((prev) => {
      const next = new Set(prev)
      if (next.has(key)) next.delete(key)
      else next.add(key)
      return next
    })
  }

  const handleExport = async () => {
    setExporting(true)
    try {
      await runOrderExport(format, selectedFields, filters, selectedIds)
      onClose()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : copy.export.failed)
    } finally {
      setExporting(false)
    }
  }

  if (!open) return null

  return (
    <AdminModal open={open} onClose={onClose} size="lg" className="max-h-[min(86vh,760px)]">
      <AdminModalHeader
        title={
          <span className="inline-flex items-center gap-2">
            <Download className="size-4 shrink-0" />
            {copy.export.title}
          </span>
        }
        onClose={onClose}
      >
        <AdminSegmentedControl
          className="w-fit shrink-0"
          size="sm"
         
          aria-label={copy.export.format}
          value={format}
          onChange={setFormat}
          options={EXPORT_FORMAT_OPTIONS}
        />
      </AdminModalHeader>
      <AdminModalBody>
        <ExportFieldPicker selectedFields={selectedFields} onToggle={toggleField} />
      </AdminModalBody>
      <AdminModalFooter>
        <div className="flex items-center gap-3">
          <span className="text-caption-1-regular text-muted-foreground">
            {selectedFields.size} / {ORDER_EXPORT_FIELDS.length} {copy.export.fields}
          </span>
          <button
            type="button"
            onClick={() => setSelectedFields(new Set(ORDER_EXPORT_FIELDS.map((f) => f.key)))}
            className="text-caption-1-medium text-muted-foreground hover:text-foreground"
          >
 {copy.export.all}
 </button>
          <button
            type="button"
            onClick={() => setSelectedFields(new Set())}
            className="text-caption-1-medium text-muted-foreground hover:text-foreground"
          >
 {copy.export.clear}
 </button>
        </div>
 <span className="flex items-center gap-2">
 <button type="button" className="admin-modal-cancel" onClick={onClose}>
 {copy.export.cancelled}
 </button>
 <button
 type="button"
 className={adminSurface.primaryBtnSm}
 onClick={() => void handleExport()}
 disabled={exporting || selectedFields.size === 0}
 >
 {exporting ? <Loader2 className="size-3.5 shrink-0 animate-spin" /> : <Download className="size-3.5 shrink-0" />}
 {copy.export.action}
 </button>
 </span>
      </AdminModalFooter>
    </AdminModal>
  )
}
