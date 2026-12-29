"use client"

import { Eye, Pencil, Trash2 } from "@/lib/admin/icons"
import { AdminIcon } from "@/components/admin/shared/admin-icon"
import { DropdownMenuItem, DropdownMenuSeparator } from "@/components/ui/dropdown-menu"
import { catalogCopy } from "@/features/catalog/copy"
import { CatalogRowMenu } from "@/components/admin/catalog/row-menu"

const copy = catalogCopy.categories

export function CategoryRowMenu({
 storefrontUrl,
 onEdit,
 onDelete,
}: {
 storefrontUrl: string
 onEdit: () => void
 onDelete: () => void
}) {
 return (
 <CatalogRowMenu label={copy.rowActions}>
 <DropdownMenuItem className="gap-2.5 text-[13px]" onClick={onEdit}>
 <AdminIcon icon={Pencil} size="sm" className="shrink-0 opacity-70" aria-hidden />
 {copy.edit}
 </DropdownMenuItem>
 <DropdownMenuItem
 className="gap-2.5 text-[13px]"
 onClick={() => window.open(storefrontUrl, "_blank", "noopener,noreferrer")}
 >
 <AdminIcon icon={Eye} size="sm" className="shrink-0 opacity-70" aria-hidden />
 {copy.viewInStore}
 </DropdownMenuItem>
 <DropdownMenuSeparator className="my-1" />
 <DropdownMenuItem variant="destructive" className="gap-2.5 text-[13px]" onClick={onDelete}>
 <AdminIcon icon={Trash2} size="sm" className="shrink-0 opacity-70" aria-hidden />
 {copy.delete}
 </DropdownMenuItem>
 </CatalogRowMenu>
 )
}
