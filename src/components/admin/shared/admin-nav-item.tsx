"use client"

import Link from "next/link"
import { Tooltip, TooltipContent } from "@/components/ui/tooltip"
import { AdminIcon } from "@/components/admin/shared/admin-icon"
import type { AdminIconComponent } from "@/lib/admin/icons"
import { cn } from "@/lib/utils"

export type AdminNavIcon = AdminIconComponent

export function AdminNavIconSlot({ icon }: { icon: AdminNavIcon }) {
  return <AdminIcon icon={icon} size="nav" />
}

export function AdminNavCountBadge({
  count,
  overlay,
  tone = "neutral",
}: {
  count: number
  overlay?: boolean
  /** `alert` — header notification bell (red); default sidebar gray */
  tone?: "neutral" | "alert"
}) {
  const text = count > 99 ? "99+" : String(count)
  return (
    <span
 className={cn(
 "ml-0 inline-flex shrink-0 items-center justify-center rounded-full bg-(--admin-nav-count-bg) text-(--admin-nav-count-fg)",
 overlay
 ? "absolute -top-0.5 -right-0.5 h-3.5 min-w-0 px-[0.1875rem] text-caption-2-semibold"
 : "h-4 min-w-4 px-[0.3125rem] text-caption-2-medium",
 tone === "alert" && "bg-(--color-status-rose-background) text-(--color-rose-900)",
 )}
      
    >
      {text}
    </span>
  )
}

type AdminNavLinkProps = {
  href: string
  label: string
  icon: AdminNavIcon
  active?: boolean
  collapsed?: boolean

 nested?: boolean
 badgeCount?: number
  badgeLabel?: string
  /** Hover description (sidebar) */
  linkHint?: string
}

export function AdminNavLink({
  href,
  label,
  icon,
  active = false,
  collapsed = false,
 nested = false,
 badgeCount,
  badgeLabel,
  linkHint,
}: AdminNavLinkProps) {
  const row = (
    <div className="admin-nav-row-wrap px-[0.625rem]">
      <Link
        href={href}
        scroll={false}
        title={collapsed ? label : linkHint}
        aria-current={active ? "page" : undefined}
        className={cn(
          "admin-nav-link box-border flex h-8 w-full items-center gap-2.5 rounded-lg px-2 text-sm font-medium tracking-[-0.015em] text-(--nx-700) outline-none transition-colors duration-150",
          active && "admin-nav-link--active",
          nested && "pl-9 text-(--nx-600)",
          collapsed && "admin-nav-link--collapsed justify-center p-0.5",
        )}
      >
        <span className="relative inline-flex shrink-0">
          <AdminNavIconSlot icon={icon} />
          {collapsed && !!badgeCount && <AdminNavCountBadge count={badgeCount} overlay />}
        </span>
        <span className={collapsed ? "sr-only" : "min-w-0 flex-1 truncate"}>{label}</span>
        {!collapsed && badgeLabel && (
          <span className={cn(
            "rounded-full px-1.5 py-px text-caption-2-semibold uppercase tracking-wide",
            badgeLabel.toLowerCase() === "beta"
              ? "bg-blue-100 text-blue-600 dark:bg-blue-900/40 dark:text-blue-400"
              : "bg-violet-100 text-violet-600 dark:bg-violet-900/40 dark:text-violet-400",
          )}>{badgeLabel}</span>
        )}
        {!collapsed && !!badgeCount && <AdminNavCountBadge count={badgeCount} />}
      </Link>
    </div>
  )

  if (!collapsed) return row

  return (
    <Tooltip>
      {row}
      <TooltipContent side="right" align="center">{label}</TooltipContent>
    </Tooltip>
  )
}
