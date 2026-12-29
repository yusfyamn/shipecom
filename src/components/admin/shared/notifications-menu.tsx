"use client"

import { useEffect, useState } from "react"
import Link from "next/link"
import { AlertTriangle, Bell, Package, Settings, X } from "@/lib/admin/icons"
import type { NoticeKind } from "@/features/notifications/load"
import { AdminSegmentedControl } from "@/components/admin/shared/admin-segmented-control"
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import type { PanelNotice } from "@/features/notifications/load"

type NoticeFilter = "all" | NoticeKind

const ICONS: Record<NoticeKind, typeof Package> = {
 stock: AlertTriangle,
 order: Package,
 system: Settings,
}

const ICON_CLASS: Record<NoticeKind, string> = {
 stock: "bg-amber-50 text-amber-600",
 order: "bg-emerald-50 text-emerald-700",
 system: "bg-(--palette-neutral-100) text-(--palette-neutral-500)",
}

const STORAGE_KEY = "shipecom.dismissed-notices"

function readDismissed(): Set<string> {
 try {
 const parsed = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "[]")
 return new Set(Array.isArray(parsed) ? parsed.filter((id) => typeof id === "string") : [])
 } catch {
 return new Set()
 }
}

function writeDismissed(ids: Set<string>) {
 localStorage.setItem(STORAGE_KEY, JSON.stringify([...ids]))
}

export function NotificationsMenu({ notices }: { notices: PanelNotice[] }) {
 const [dismissed, setDismissed] = useState<Set<string> | null>(null)
 const [filter, setFilter] = useState<NoticeFilter>("all")

 useEffect(() => {
 setDismissed(readDismissed())
 }, [])

 const open = dismissed ? notices.filter((notice) => !dismissed.has(notice.id)) : notices
 const visible = filter === "all" ? open : open.filter((notice) => notice.kind === filter)
 const count = dismissed ? open.length : 0

 function dismiss(ids: string[]) {
 setDismissed((current) => {
 const next = new Set(current ?? readDismissed())
 for (const id of ids) next.add(id)
 writeDismissed(next)
 return next
 })
 }

 return (
 <Sheet>
 <SheetTrigger
 className="relative inline-flex size-8 items-center justify-center rounded-md text-muted-foreground hover:bg-muted hover:text-foreground"
 aria-label={count > 0 ? `Notifications, ${count} new` : "Notifications"}
 >
 <Bell className="size-4" />
 {count > 0 ? (
 <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[color-mix(in_srgb,var(--palette-danger-border,#be123c)_72%,white)] px-1 text-[10px] leading-none font-medium text-white">
 {count > 9 ? "9+" : count}
 </span>
 ) : null}
 </SheetTrigger>
 <SheetContent
 side="right"
 className="admin-notice-sheet w-full gap-0 overflow-hidden rounded-xl border border-(--palette-neutral-200) p-0 shadow-lg sm:max-w-[26rem]"
 style={{ top: 12, right: 12, bottom: 12, left: "auto", height: "auto" }}
 >
 <SheetHeader className="flex-row items-center justify-between pr-12">
 <SheetTitle className="text-[15px] font-medium text-(--palette-popover-fg)">Notifications</SheetTitle>
 {visible.length > 0 ? (
 <button
 type="button"
 onClick={() => dismiss(visible.map((notice) => notice.id))}
 className="text-[13px] text-(--palette-neutral-500) hover:text-(--palette-popover-fg)"
 >
 Clear all
 </button>
 ) : null}
 </SheetHeader>
 <div className="admin-root bg-transparent px-3 pt-2" style={{ backgroundColor: "transparent" }}>
 <AdminSegmentedControl
 className="admin-seg--on-gray admin-notice-seg"
 size="sm"
 fullWidth
 aria-label="Notification type"
 value={filter}
 onChange={setFilter}
 options={[
 { value: "all", label: "All" },
 { value: "order", label: "Orders" },
 { value: "stock", label: "Stock" },
 { value: "system", label: "System" },
 ]}
 />
 </div>
 {visible.length === 0 ? (
 <p className="px-4 py-10 text-center text-[13px] text-(--palette-neutral-500)">
 {filter === "all" ? "You are up to date." : "Nothing in this group."}
 </p>
 ) : (
 <ul className="min-h-0 flex-1 overflow-y-auto p-2">
 {visible.map((notice) => {
 const Icon = ICONS[notice.kind]
 return (
 <li key={notice.id} className="flex items-start gap-2.5 rounded-md px-2 py-2 hover:bg-(--palette-neutral-100)">
 <span className="relative mt-0.5">
 {notice.fresh ? <span className="absolute -top-0.5 -left-0.5 size-1.5 rounded-full bg-(--palette-brand-500)" /> : null}
 <span className={`flex size-8 items-center justify-center rounded-md ${ICON_CLASS[notice.kind]}`}>
 <Icon className="size-4" />
 </span>
 </span>
 <Link href={notice.href} className="min-w-0 flex-1">
 <span className="block truncate text-[13px] font-medium text-(--palette-popover-fg)">{notice.title}</span>
 <span className="mt-0.5 flex items-center justify-between gap-3 text-[12px] text-(--palette-neutral-500)">
 <span className="truncate">{notice.detail}</span>
 <span className="shrink-0">{notice.when}</span>
 </span>
 </Link>
 <button
 type="button"
 aria-label={`Dismiss ${notice.title}`}
 onClick={() => dismiss([notice.id])}
 className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-md text-(--palette-neutral-400) hover:bg-(--palette-neutral-200) hover:text-(--palette-popover-fg)"
 >
 <X className="size-3.5" />
 </button>
 </li>
 )
 })}
 </ul>
 )}
 </SheetContent>
 </Sheet>
 )
}
