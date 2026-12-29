"use client"

import type { ReactNode } from "react"
import Link from "next/link"
import { ChevronRight } from "@/lib/admin/icons"
import { cn } from "@/lib/utils"

export function AdminMobileList({ className, children }: { className?: string; children: ReactNode }) {
  return <ul className={cn("m-0 list-none p-0", className)}>{children}</ul>
}

type AdminMobileListRowProps = {
  href?: string
  onClick?: () => void
  primary: ReactNode
  secondary?: ReactNode
  trailing?: ReactNode
  leading?: ReactNode
 showChevron?: boolean
 className?: string
 /** Row selected (bulk action mode) */
 selected?: boolean
 /** Sits beside the row link, so it stays clickable without nesting a button in it. */
 aside?: ReactNode
}

export function AdminMobileListRow({
  href,
  onClick,
  primary,
  secondary,
  trailing,
  leading,
 showChevron = true,
 className,
 selected,
 aside,
}: AdminMobileListRowProps) {
  const rowClass = cn(
    "admin-mobile-list-row flex w-full min-w-0 items-center gap-2.5 px-3 py-2.5 text-left transition-[filter,box-shadow]",
    selected && "admin-mobile-list-row--selected",
    className
  )

  const body = (
    <>
      {leading}
      <div className="min-w-0 flex-1">
        <div className="truncate text-body-medium leading-snug text-foreground">{primary}</div>
        {secondary ? (
          <div className="mt-0.5 line-clamp-2 text-caption-1-regular text-muted-foreground">{secondary}</div>
        ) : null}
      </div>
      {trailing ? <div className="shrink-0 text-right">{trailing}</div> : null}
      {showChevron && href ? (
        <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground/55" aria-hidden />
      ) : null}
    </>
  )

 if (href) {
 return (
 <li className="flex items-center">
 <Link href={href} className={rowClass}>
 {body}
 </Link>
 {aside ? <div className="shrink-0 pr-2">{aside}</div> : null}
 </li>
 )
 }

  return (
    <li>
      <button type="button" onClick={onClick} className={rowClass}>
        {body}
      </button>
    </li>
  )
}

export function AdminMobileListSkeleton({ rows = 6 }: { rows?: number }) {
  return (
    <ul className="m-0 list-none p-0" aria-hidden>
      {Array.from({ length: rows }).map((_, i) => (
<li key={i}>
 <div className="flex items-center gap-2.5 px-3 py-2.5">
            <div className="h-9 w-9 shrink-0 animate-pulse rounded-md bg-[var(--bg-component)]" />
            <div className="min-w-0 flex-1 space-y-1.5">
              <div className="h-3.5 w-[70%] animate-pulse rounded bg-[var(--bg-component)]" />
              <div className="h-3 w-[45%] animate-pulse rounded bg-[var(--bg-component)]" />
            </div>
            <div className="h-4 w-12 animate-pulse rounded bg-[var(--bg-component)]" />
          </div>
        </li>
      ))}
    </ul>
  )
}
