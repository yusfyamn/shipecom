"use client"

import { cn } from "@/lib/utils"

/**
 * The store name in the sidebar. One store per deployment, so there is nothing to switch.
 */
export function AdminSiteSwitcher({ storeName, className }: { storeName: string; className?: string }) {
 const initial = Array.from(storeName)[0]?.toUpperCase()

 return (
 <div className={cn("flex min-w-0 items-center gap-2 pl-[5px] pr-2", className)}>
 <span aria-hidden="true" className="admin-sidebar-avatar-frame flex shrink-0 items-center justify-center">
 <span className="admin-sidebar-avatar-frame__inner flex items-center justify-center overflow-hidden text-caption-1-semibold text-foreground">
 {initial}
 </span>
 </span>
 <span className="text-sm font-semibold tracking-tight min-w-0 truncate text-[var(--fg-base)]">
 {storeName}
 </span>
 </div>
 )
}
