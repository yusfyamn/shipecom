"use client"

import { Mail } from "@/lib/admin/icons"
import { AdminIcon } from "@/components/admin/shared/admin-icon"
import { DropdownMenuItem } from "@/components/ui/dropdown-menu"
import { catalogCopy } from "@/features/catalog/copy"
import { CatalogRowMenu } from "@/components/admin/catalog/row-menu"

const copy = catalogCopy.abandonedCarts

export function CartRowMenu({
 sent,
 disabled,
 onSend,
}: {
 sent: boolean
 disabled?: boolean
 onSend: () => void
}) {
 return (
 <CatalogRowMenu label={copy.rowActions} disabled={disabled} width="w-48">
 <DropdownMenuItem className="gap-2.5 text-[13px]" disabled={disabled} onClick={onSend}>
 <AdminIcon icon={Mail} size="sm" className="shrink-0 opacity-70" aria-hidden />
 {sent ? copy.resendReminder : copy.sendReminder}
 </DropdownMenuItem>
 </CatalogRowMenu>
 )
}
