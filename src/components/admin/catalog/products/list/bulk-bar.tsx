"use client"

import { Archive, Trash2 } from "@/lib/admin/icons"
import { AdminIcon } from "@/components/admin/shared/admin-icon"
import { AdminSelectBox } from "@/components/admin/shared/admin-select-box"
import { Button } from "@/components/ui/button"
import { adminSurface } from "@/lib/admin/ui/surface-classes"
import { catalogCopy } from "@/features/catalog/copy"

const copy = catalogCopy.products

export function ProductsBulkBar({
 selectedCount,
 allSelected,
 someSelected,
 saving,
 publishedCount,
 draftCount,
 onSelectAll,
 onClearSelection,
 onArchive,
 onPrice,
 onStock,
 onBarcode,
 onPublish,
 onUnpublish,
 onDelete,
}: {
 selectedCount: number
 allSelected: boolean
 someSelected: boolean
 saving: boolean
 publishedCount: number
 draftCount: number
 onSelectAll: () => void
 onClearSelection: () => void
 onArchive: () => void
 onPrice: () => void
 onStock: () => void
 onBarcode: () => void
 onPublish: () => void
 onUnpublish: () => void
 onDelete: () => void
}) {
 return (
 <div className={adminSurface.listBulkBar}>
 <div className="flex flex-wrap items-center gap-3">
 <button
 type="button"
 onClick={allSelected ? onClearSelection : onSelectAll}
 className="flex items-center gap-1.5 text-caption-1-medium text-muted-foreground transition-colors hover:text-foreground"
 >
 <AdminSelectBox checked={allSelected} />
 {allSelected ? copy.deselectAll : copy.selectAll}
 </button>
 <span className="text-caption-1-regular text-muted-foreground">
 <span className="text-body-semibold text-foreground">{selectedCount}</span> {copy.selected}
 </span>
 </div>
 <div className={adminSurface.listBulkActions}>
 <Button size="sm" variant="outline" disabled={saving || !someSelected} onClick={onPrice}>
 {copy.bulkPrice}
 </Button>
 <Button size="sm" variant="outline" disabled={saving || !someSelected} onClick={onStock}>
 {copy.bulkStock}
 </Button>
 <Button size="sm" variant="outline" disabled={saving || !someSelected} onClick={onBarcode}>
 {copy.bulkBarcode}
 </Button>
 {draftCount > 0 ? (
 <Button size="sm" variant="secondary" disabled={saving} onClick={onPublish}>
 {copy.publishSelected} ({draftCount})
 </Button>
 ) : null}
 {publishedCount > 0 ? (
 <Button size="sm" variant="outline" disabled={saving} onClick={onUnpublish}>
 {copy.unpublishSelected} ({publishedCount})
 </Button>
 ) : null}
 <Button size="sm" variant="outline" disabled={saving || !someSelected} onClick={onArchive}>
 <AdminIcon icon={Archive} size="sm" className="mr-0.5" />
 {copy.archiveCount}
 </Button>
 <Button
 size="sm"
 variant="outline"
 className="admin-btn-outline--danger"
 disabled={saving || !someSelected}
 onClick={onDelete}
 >
 <AdminIcon icon={Trash2} size="sm" className="mr-0.5" />
 {copy.deleteSelected}
 </Button>
 </div>
 </div>
 )
}
