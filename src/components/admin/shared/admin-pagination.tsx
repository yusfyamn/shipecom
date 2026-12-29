"use client"

import type { ReactNode } from "react"
import { ChevronLeft, ChevronRight } from "@/lib/admin/icons"
import { resetAdminMainScroll } from "@/lib/admin/ui/main-scroll"
import { cn } from "@/lib/utils"
import { formatAdminNumber } from "@/lib/admin/format/locale"
import { adminSurface } from "@/lib/admin/ui/surface-classes"
import { sharedCopy as copy } from "@/components/admin/shared/copy"

export interface AdminPaginationProps {
 page: number
 totalPages: number
 onPageChange: (page: number) => void
 disabled?: boolean
 totalCount?: number
 pageSize?: number
 className?: string
}

function PaginationBtn({
 children,
 disabled,
 onClick,
 ariaLabel,
}: {
 children: ReactNode
 disabled?: boolean
 onClick: () => void
 ariaLabel?: string
}) {
 return (
 <button
 type="button"
 aria-label={ariaLabel}
 disabled={disabled}
 onClick={onClick}
 className={adminSurface.paginationBtn}
 >
 {children}
 </button>
 )
}

export function AdminPagination({
 page,
 totalPages,
 onPageChange,
 disabled = false,
 totalCount,
 pageSize,
 className,
}: AdminPaginationProps) {
 const goToPage = (next: number) => {
 resetAdminMainScroll()
 onPageChange(next)
 }

 const isFirst = page <= 1
 const isLast = page >= totalPages

 const from = totalCount != null && pageSize != null ? (page - 1) * pageSize + 1 : null
 const to = totalCount != null && pageSize != null ? Math.min(page * pageSize, totalCount) : null

 const meta =
 from != null && to != null && totalCount != null ? (
 <>
 {from}–{to} / {formatAdminNumber(totalCount)} {copy.records}
 </>
 ) : (
 <>
 {copy.page} {page} / {totalPages}
 </>
 )

 return (
 <div className={cn(adminSurface.pagination, className)}>
 <span className={adminSurface.paginationMeta}>{meta}</span>
 {totalPages > 1 ? (
 <div className={adminSurface.paginationNav}>
 <PaginationBtn disabled={isFirst || disabled} onClick={() => goToPage(page - 1)} ariaLabel="Previous page">
 <ChevronLeft className="size-3.5 shrink-0" aria-hidden />
 {copy.previous}
 </PaginationBtn>
 <PaginationBtn disabled={isLast || disabled} onClick={() => goToPage(page + 1)} ariaLabel="Next page">
 {copy.next}
 <ChevronRight className="size-3.5 shrink-0" aria-hidden />
 </PaginationBtn>
 </div>
 ) : null}
 </div>
 )
}
