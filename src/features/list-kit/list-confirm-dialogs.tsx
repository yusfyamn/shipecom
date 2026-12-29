"use client"

import { AdminConfirmDialog } from "@/components/admin/shared/admin-confirm-dialog"

export type ListConfirmCopy = {
  bulkArchiveTitle: string
  bulkArchiveDescription: string
  bulkArchiveConfirm: string
  bulkDeleteTitle: string
  bulkDeleteDescription: string
  bulkDeleteConfirm: string
  singleArchiveTitle: string
  singleArchiveDescription: string
  singleArchiveConfirm: string
  singleDeleteTitle: string
  singleDeleteDescription: string
  singleDeleteConfirm: string
}

type Props = {
  copy: ListConfirmCopy
  selectedCount: number
  bulkSaving: boolean
  archiveConfirmOpen: boolean
  setArchiveConfirmOpen: (open: boolean) => void
  deleteConfirmOpen: boolean
  setDeleteConfirmOpen: (open: boolean) => void
  singleArchiveId: string | null
  setSingleArchiveId: (id: string | null) => void
  singleDeleteId: string | null
  setSingleDeleteId: (id: string | null) => void
  onBulkArchive: () => void
  onBulkDelete: () => void
  onArchive: (id: string) => Promise<void>
  onDelete: (id: string) => Promise<void>
}

/** The four confirmations every selectable list has. Copy comes from the module. */
export function ListConfirmDialogs({
  copy,
  bulkSaving,
  archiveConfirmOpen,
  setArchiveConfirmOpen,
  deleteConfirmOpen,
  setDeleteConfirmOpen,
  singleArchiveId,
  setSingleArchiveId,
  singleDeleteId,
  setSingleDeleteId,
  onBulkArchive,
  onBulkDelete,
  onArchive,
  onDelete,
}: Props) {
  return (
    <>
      <AdminConfirmDialog
        open={archiveConfirmOpen}
        title={copy.bulkArchiveTitle}
        description={copy.bulkArchiveDescription}
        confirmLabel={copy.bulkArchiveConfirm}
        loading={bulkSaving}
        onConfirm={onBulkArchive}
        onCancel={() => setArchiveConfirmOpen(false)}
      />
      <AdminConfirmDialog
        open={deleteConfirmOpen}
        title={copy.bulkDeleteTitle}
        description={copy.bulkDeleteDescription}
        confirmLabel={copy.bulkDeleteConfirm}
        variant="danger"
        loading={bulkSaving}
        onConfirm={onBulkDelete}
        onCancel={() => setDeleteConfirmOpen(false)}
      />
      <AdminConfirmDialog
        open={singleArchiveId !== null}
        title={copy.singleArchiveTitle}
        description={copy.singleArchiveDescription}
        confirmLabel={copy.singleArchiveConfirm}
        onConfirm={() => {
          if (!singleArchiveId) return
          void onArchive(singleArchiveId).finally(() => setSingleArchiveId(null))
        }}
        onCancel={() => setSingleArchiveId(null)}
      />
      <AdminConfirmDialog
        open={singleDeleteId !== null}
        title={copy.singleDeleteTitle}
        description={copy.singleDeleteDescription}
        confirmLabel={copy.singleDeleteConfirm}
        variant="danger"
        onConfirm={() => {
          if (!singleDeleteId) return
          void onDelete(singleDeleteId).finally(() => setSingleDeleteId(null))
        }}
        onCancel={() => setSingleDeleteId(null)}
      />
    </>
  )
}
