"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Check, X } from "@/lib/admin/icons"
import { AdminIcon } from "@/components/admin/shared/admin-icon"
import { DropdownMenuItem } from "@/components/ui/dropdown-menu"
import { catalogCopy } from "@/features/catalog/copy"
import { setReviewStatusAction } from "@/features/catalog/reviews/actions"
import { CatalogRowMenu } from "@/components/admin/catalog/row-menu"

const copy = catalogCopy.reviews

/** Approve puts the review on the storefront; reject takes it off. */
export function ReviewRowMenu({ id, status }: { id: string; status: string }) {
 const router = useRouter()
 const [pending, setPending] = useState(false)

 const decide = (next: "approved" | "rejected") => {
 if (pending || next === status) return
 setPending(true)
 void setReviewStatusAction([id], next)
 .then(() => router.refresh())
 .finally(() => setPending(false))
 }

 return (
 <CatalogRowMenu label={copy.rowActions} disabled={pending} width="w-44">
 <DropdownMenuItem className="gap-2.5 text-[13px]" disabled={pending || status === "approved"} onClick={() => decide("approved")}>
 <AdminIcon icon={Check} size="sm" className="shrink-0 opacity-70" aria-hidden />
 {copy.approve}
 </DropdownMenuItem>
 <DropdownMenuItem className="gap-2.5 text-[13px]" disabled={pending || status === "rejected"} onClick={() => decide("rejected")}>
 <AdminIcon icon={X} size="sm" className="shrink-0 opacity-70" aria-hidden />
 {copy.reject}
 </DropdownMenuItem>
 </CatalogRowMenu>
 )
}
