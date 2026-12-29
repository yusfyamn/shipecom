"use client"

import type { ReactNode } from "react"
import { cn } from "@/lib/utils"

export const listDetailType = {
  sectionTitle: "text-xs font-semibold leading-none text-foreground",
 primaryMedium: "text-sm font-medium leading-snug text-foreground",
 primarySemibold: "text-sm font-semibold leading-snug text-foreground",
 bodyMuted: "text-sm leading-relaxed text-muted-foreground",
  meta: "text-[11px] leading-normal text-muted-foreground",
  fieldLabel: "text-xs font-medium text-muted-foreground",
  fieldValue: "text-sm text-foreground",
} as const

export function AdminListExpandedBlock({ title, children }: { title: string; children: ReactNode }) {
 return (
 <div className="flex h-full min-h-0 flex-col border-b border-[var(--card-border)] last:border-b-0">
 <div className="flex min-h-10 shrink-0 items-center border-b border-[var(--card-border)] bg-[var(--card-bg-outer)]/55 px-5 py-2.5 md:px-6">
 <h4 className={listDetailType.sectionTitle}>{title}</h4>
 </div>
 <div className="flex-1 px-5 py-4 md:px-6">{children}</div>
 </div>
 )
}

export function AdminListDetailRow({
  label,
  value,
  mono,
}: {
  label: string
  value: ReactNode
  mono?: boolean
}) {
  if (value == null || value === "") return null
  return (
    <div className="grid grid-cols-1 gap-1 border-b border-border/35 py-2.5 last:border-0 sm:grid-cols-[minmax(0,38%)_1fr] sm:gap-x-4">
      <dt className={listDetailType.fieldLabel}>{label}</dt>
      <dd className={cn(listDetailType.fieldValue, "break-words", mono && "font-mono text-xs")}>
        {value}
      </dd>
    </div>
  )
}
