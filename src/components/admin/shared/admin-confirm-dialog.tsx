"use client"

import { AdminModal, AdminModalFooter, AdminModalHeader } from "@/components/admin/shared/admin-modal"
import { adminSurface } from "@/lib/admin/ui/surface-classes"
import { cn } from "@/lib/utils"

type AdminConfirmDialogProps = {
  open: boolean
  title?: string
  description?: string
  confirmLabel?: string
  cancelLabel?: string
  variant?: "danger" | "warning"
  loading?: boolean
  zIndex?: number
  onConfirm: () => void
  onCancel: () => void
}

export function AdminConfirmDialog({
  open,
  title = "Are you sure?",
  description = "This action cannot be undone.",
  confirmLabel = "Delete",
  cancelLabel = "Cancel",
  variant = "danger",
  loading = false,
  zIndex = 60,
  onConfirm,
  onCancel,
}: AdminConfirmDialogProps) {
  return (
    <AdminModal open={open} onClose={onCancel} size="sm" zIndex={zIndex}>
 <AdminModalHeader title={title} description={description} onClose={onCancel} />
 <AdminModalFooter>
 <button type="button" className="admin-modal-cancel" disabled={loading} onClick={onCancel}>
 {cancelLabel}
 </button>
        <button
          type="button"
          className={cn(
            variant === "danger" && adminSurface.dangerBtnSm,
            variant === "warning" && adminSurface.primaryBtnSm,
          )}
          disabled={loading}
          onClick={onConfirm}
        >
          {loading ? "Processing…" : confirmLabel}
        </button>
      </AdminModalFooter>
    </AdminModal>
  )
}
