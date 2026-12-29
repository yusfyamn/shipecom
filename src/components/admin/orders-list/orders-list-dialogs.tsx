"use client"

import { AdminCreateOrderDialog } from "@/components/admin/shared/admin-create-order-dialog"
import { ListConfirmDialogs, type ListConfirmCopy } from "@/features/list-kit/list-confirm-dialogs"
import { AdminOrderExportDialog } from "@/components/admin/orders-list/export/admin-order-export-dialog"
import type { AdminOrdersFilters } from "@/features/orders/filters"

type Props = {
  filters: AdminOrdersFilters
  selectedCount: number
  someSelected: boolean
  selectedIds: string[]
  createOrderOpen: boolean
  setCreateOrderOpen: (open: boolean) => void
  exportOpen: boolean
  setExportOpen: (open: boolean) => void
  bulkSaving: boolean
  archiveConfirmOpen: boolean
  setArchiveConfirmOpen: (open: boolean) => void
  deleteConfirmOpen: boolean
  setDeleteConfirmOpen: (open: boolean) => void
  singleArchiveId: string | null
  setSingleArchiveId: (id: string | null) => void
  singleDeleteId: string | null
  setSingleDeleteId: (id: string | null) => void
  onCreated: () => void
  onBulkArchive: () => void
  onBulkDelete: () => void
  onArchive: (id: string) => Promise<void>
  onDelete: (id: string) => Promise<void>
}

export function OrdersListDialogs({
  filters,
  selectedCount,
  someSelected,
  selectedIds,
  createOrderOpen,
  setCreateOrderOpen,
  exportOpen,
  setExportOpen,
  bulkSaving,
  archiveConfirmOpen,
  setArchiveConfirmOpen,
  deleteConfirmOpen,
  setDeleteConfirmOpen,
  singleArchiveId,
  setSingleArchiveId,
  singleDeleteId,
  setSingleDeleteId,
  onCreated,
  onBulkArchive,
  onBulkDelete,
  onArchive,
  onDelete,
}: Props) {
  const archiveCountLabel = selectedCount === 1 ? "1 order" : `${selectedCount} orders`
  const copy: ListConfirmCopy = {
    bulkArchiveTitle: "Archive orders",
    bulkArchiveDescription: `Archive ${archiveCountLabel}? They will be removed from the active list and remain in the archive.`,
    bulkArchiveConfirm: `Archive ${selectedCount}`,
    bulkDeleteTitle: "Delete orders",
    bulkDeleteDescription: `Remove ${archiveCountLabel} from the active list? They are archived, not permanently erased.`,
    bulkDeleteConfirm: `Delete ${selectedCount}`,
    singleArchiveTitle: "Archive order",
    singleArchiveDescription: "This order will be removed from the active list. You can still view it in the archive.",
    singleArchiveConfirm: "Archive",
    singleDeleteTitle: "Delete order",
    singleDeleteDescription:
      "Remove this order from the active list? It is archived, not permanently erased. You can open it later from Archived orders.",
    singleDeleteConfirm: "Delete order",
  }

  return (
    <>
      <AdminCreateOrderDialog open={createOrderOpen} onOpenChange={setCreateOrderOpen} onCreated={onCreated} />
      <AdminOrderExportDialog
        open={exportOpen}
        onClose={() => setExportOpen(false)}
        filters={{
          q: filters.q,
          status: filters.status,
          dateFrom: filters.dateFrom ?? "",
          dateTo: filters.dateTo ?? "",
        }}
        selectedIds={someSelected ? selectedIds : []}
      />
      <ListConfirmDialogs
        copy={copy}
        selectedCount={selectedCount}
        bulkSaving={bulkSaving}
        archiveConfirmOpen={archiveConfirmOpen}
        setArchiveConfirmOpen={setArchiveConfirmOpen}
        deleteConfirmOpen={deleteConfirmOpen}
        setDeleteConfirmOpen={setDeleteConfirmOpen}
        singleArchiveId={singleArchiveId}
        setSingleArchiveId={setSingleArchiveId}
        singleDeleteId={singleDeleteId}
        setSingleDeleteId={setSingleDeleteId}
        onBulkArchive={onBulkArchive}
        onBulkDelete={onBulkDelete}
        onArchive={onArchive}
        onDelete={onDelete}
      />
    </>
  )
}
