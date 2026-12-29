"use client"

import { Trash2 } from "@/lib/admin/icons"
import { AdminIcon } from "@/components/admin/shared/admin-icon"
import { AdminSelectBox } from "@/components/admin/shared/admin-select-box"
import { Button } from "@/components/ui/button"
import { adminSurface } from "@/lib/admin/ui/surface-classes"

/**
 * The bulk bar for a list whose rows are only on or off: select, activate,
 * deactivate, delete. Categories and collections share it; the labels come
 * from the module's own copy.
 */
export function ActiveBulkBar({
 copy,
 selectedCount,
 allSelected,
 someSelected,
 saving,
 onSelectAll,
 onClearSelection,
 onSetActive,
 onDelete,
}: {
 copy: {
 selectAll: string
 deselectAll: string
 selected: (count: number) => string
 activateSelected: string
 deactivateSelected: string
 deleteSelected: string
 }
 selectedCount: number
 allSelected: boolean
 someSelected: boolean
 saving: boolean
 onSelectAll: () => void
 onClearSelection: () => void
 onSetActive: (next: boolean) => void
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
 <span className="text-body-semibold text-foreground">{copy.selected(selectedCount)}</span>
 </span>
 </div>
 <div className={adminSurface.listBulkActions}>
 <Button size="sm" variant="secondary" disabled={saving || !someSelected} onClick={() => onSetActive(true)}>
 {copy.activateSelected}
 </Button>
 <Button size="sm" variant="outline" disabled={saving || !someSelected} onClick={() => onSetActive(false)}>
 {copy.deactivateSelected}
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
