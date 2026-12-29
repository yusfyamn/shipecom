"use client"

import type { ReactNode } from "react"
import { Loader2, Package } from "@/lib/admin/icons"
import { AdminIcon } from "@/components/admin/shared/admin-icon"
import { SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { adminSurface } from "@/lib/admin/ui/surface-classes"
import { cn } from "@/lib/utils"
import { catalogCopy } from "@/features/catalog/copy"
import type { ProductRow } from "@/components/admin/catalog/products/list/types"

const copy = catalogCopy.products

const SHEET_PANEL =
 "admin-root admin-sheet-float flex w-full flex-col gap-0 border-0 bg-[var(--card-bg-outer)] p-0 text-[var(--fg-base)] data-[side=right]:border-0 [&_[data-slot=sheet-close]]:top-3.5 [&_[data-slot=sheet-close]]:right-3.5 [&_[data-slot=sheet-close]]:z-10"

export function numberOf(value: string): number {
 return value.trim() === "" ? Number.NaN : Number(value.replace(",", "."))
}

export function SheetShell({ title, count, children, footer }: {
 title: string
 count: number
 children: ReactNode
 footer: ReactNode
}) {
 return (
 <SheetContent side="right" className={SHEET_PANEL}>
 <div className="min-h-0 flex-1">
 <SheetHeader className="gap-1 p-0">
 <SheetTitle>{title}</SheetTitle>
 <SheetDescription>{copy.bulkCount(count)}</SheetDescription>
 </SheetHeader>
 <div className="flex flex-col gap-4">{children}</div>
 {footer}
 </div>
 </SheetContent>
 )
}

export function ApplyButton({ count, busy, disabled, onApply }: {
 count: number
 busy: boolean
 disabled: boolean
 onApply: () => void
}) {
 return (
 <SheetFooter className="admin-sheet-float-footer mt-0 p-0">
 <button type="button" className={cn(adminSurface.primaryBtn, "w-full")} disabled={disabled || count === 0} onClick={onApply}>
 {busy ? <Loader2 className="size-4 animate-spin" /> : null}
 {copy.applyTo} {copy.productCount(count)}
 </button>
 </SheetFooter>
 )
}

export function ProductLine({ product, meta, aside }: { product: ProductRow; meta?: string; aside?: ReactNode }) {
 return (
 <li className="flex items-center gap-3">
 {product.thumbnailUrl ? (
 // eslint-disable-next-line @next/next/no-img-element
 <img src={product.thumbnailUrl} alt="" className="h-9 aspect-[3/4] w-auto shrink-0 rounded-md border border-border object-cover" />
 ) : (
 <span className="flex h-9 aspect-[3/4] w-auto shrink-0 items-center justify-center rounded-md border border-border bg-muted">
 <AdminIcon icon={Package} size="sm" className="text-muted-foreground" />
 </span>
 )}
 <span className="min-w-0 flex-1">
 <span className="block truncate text-caption-1-medium">{product.title}</span>
 <span className="block truncate font-mono text-caption-2-regular text-muted-foreground">{meta ?? product.sku ?? ""}</span>
 </span>
 {aside ? <span className="shrink-0 text-right">{aside}</span> : null}
 </li>
 )
}

export function Change({ from, to }: { from: string; to: string }) {
 return (
 <span className="tabular-nums text-caption-1-regular text-muted-foreground">
 {from}
 <span className="mx-1 text-foreground">→</span>
 <span className="text-body-medium text-foreground">{to}</span>
 </span>
 )
}

export function ValueField({ value, onChange, prefix, suffix, placeholder }: {
 value: string
 onChange: (value: string) => void
 prefix?: string
 suffix?: string
 placeholder: string
}) {
 return (
 <div className="flex h-9 items-center gap-2 rounded-lg bg-(--bg-base) px-3 shadow-[var(--admin-field-ring)] transition-[box-shadow] focus-within:shadow-[0_0_0_3px_color-mix(in_srgb,var(--nx-900)_8%,transparent),0_0_0_1px_color-mix(in_srgb,var(--nx-900)_55%,transparent)]">
 {prefix ? <span className="text-caption-1-regular text-muted-foreground">{prefix}</span> : null}
 <input
 data-sheet-value=""
 value={value}
 inputMode="decimal"
 placeholder={placeholder}
 aria-label={copy.value}
 onChange={(event) => onChange(event.target.value)}
 className="h-full w-full bg-transparent p-0 text-body-regular tabular-nums shadow-none outline-none placeholder:text-muted-foreground"
 />
 {suffix ? <span className="shrink-0 text-caption-1-regular text-muted-foreground">{suffix}</span> : null}
 </div>
 )
}
