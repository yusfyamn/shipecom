"use client"

import { Mail } from "@/lib/admin/icons"
import { AdminIcon } from "@/components/admin/shared/admin-icon"
import { AdminSelectBox } from "@/components/admin/shared/admin-select-box"
import { Button } from "@/components/ui/button"
import { adminSurface } from "@/lib/admin/ui/surface-classes"
import { catalogCopy } from "@/features/catalog/copy"

const copy = catalogCopy.abandonedCarts

export function CartsBulkBar({
 selectedCount,
 allSelected,
 someSelected,
 sending,
 onSelectAll,
 onClearSelection,
 onSend,
}: {
 selectedCount: number
 allSelected: boolean
 someSelected: boolean
 sending: boolean
 onSelectAll: () => void
 onClearSelection: () => void
 onSend: () => void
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
 <Button size="sm" variant="secondary" disabled={sending || !someSelected} onClick={onSend}>
 <AdminIcon icon={Mail} size="sm" className="mr-0.5" />
 {copy.sendSelected}
 </Button>
 </div>
 </div>
 )
}
