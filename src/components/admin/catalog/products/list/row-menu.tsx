"use client"

import { Archive, Eye, Pencil, Trash2 } from "@/lib/admin/icons"
import { AdminIcon } from "@/components/admin/shared/admin-icon"
import { DropdownMenuItem, DropdownMenuSeparator } from "@/components/ui/dropdown-menu"
import { catalogCopy } from "@/features/catalog/copy"
import { CatalogRowMenu } from "@/components/admin/catalog/row-menu"

const copy = catalogCopy.products

export function ProductRowMenu({
 archived,
 storefrontUrl,
 onEdit,
 onArchive,
 onDelete,
}: {
 archived: boolean
 storefrontUrl: string | null
 onEdit: () => void
 onArchive: () => void
 onDelete: () => void
}) {
 return (
 <CatalogRowMenu label={copy.rowActions} width="w-44">
 <DropdownMenuItem className="gap-2.5 text-[13px]" onClick={onEdit}>
 <AdminIcon icon={Pencil} size="sm" className="shrink-0 opacity-70" aria-hidden />
 {copy.edit}
 </DropdownMenuItem>
 {storefrontUrl ? (
 <DropdownMenuItem
 className="gap-2.5 text-[13px]"
 onClick={() => window.open(storefrontUrl, "_blank", "noopener,noreferrer")}
 >
 <AdminIcon icon={Eye} size="sm" className="shrink-0 opacity-70" aria-hidden />
 {copy.viewInStore}
 </DropdownMenuItem>
 ) : null}
 {archived ? null : (
 <DropdownMenuItem className="gap-2.5 text-[13px]" onClick={onArchive}>
 <AdminIcon icon={Archive} size="sm" className="shrink-0 opacity-70" aria-hidden />
 {copy.archive}
 </DropdownMenuItem>
 )}
 <DropdownMenuSeparator className="my-1" />
 <DropdownMenuItem variant="destructive" className="gap-2.5 text-[13px]" onClick={onDelete}>
 <AdminIcon icon={Trash2} size="sm" className="shrink-0 opacity-70" aria-hidden />
 {copy.deleteSelected}
 </DropdownMenuItem>
 </CatalogRowMenu>
 )
}
