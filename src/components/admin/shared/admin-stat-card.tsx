"use client"

import type { ReactNode } from "react"
import Link from "next/link"
import { AdminIcon } from "@/components/admin/shared/admin-icon"
import { type AdminIconComponent } from "@/lib/admin/icons"
import { cn } from "@/lib/utils"
import { AdminSmoothCount } from "@/components/admin/shared/admin-smooth-count"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"

export interface AdminStatCardProps {
  title: string
  value: string
  /** Animated numeric value — uses ticker instead of value string when set */
  numericValue?: number
  numericFormat?: (value: number) => string
  icon: AdminIconComponent
  /** Page navigasyonu (dashboard etc.) */
  href?: string
 /** Clickable stat (product status filter etc.) */
 active?: boolean
 onClick?: () => void
 /** Dashboard: warning ring */
 alert?: boolean
 /** Full value in compact display (hover) */
 valueTitle?: string
  children?: ReactNode
  accent?: string
  comparisonLabel?: string
 pct?: number | null
}

export function AdminStatCard({
  title,
  value,
  numericValue,
  numericFormat,
  icon: Icon,
  href,
 active,
 onClick,
 alert,
 valueTitle,
  children,
  accent,
  comparisonLabel,
  pct,
}: AdminStatCardProps) {
  const valueInner =
    numericValue !== undefined ? (
      <AdminSmoothCount value={numericValue} format={numericFormat} />
    ) : (
      value
    )

  const amount = (
    <span className="block min-w-0 truncate text-[clamp(1.125rem,12cqi,1.875rem)] leading-tight font-medium tracking-[-0.045em] text-foreground tabular-nums">
      {valueInner}
    </span>
  )

  const body = (
    <>
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 max-sm:min-h-11">
        <div className="flex items-center gap-1.5 text-[13px] font-medium tracking-tight text-(--fg-subtle)">
          <AdminIcon icon={Icon} size="md" className={accent} />
          {title}
        </div>
        {pct != null && pct !== 0 && (
          <span
            title={comparisonLabel}
            className={cn(
              "ml-auto rounded-md px-1.5 py-0.5 text-xs font-medium tabular-nums",
              pct > 0 ? "bg-status-lime-background text-status-lime-text" : "bg-status-rose-background text-status-rose-text",
            )}
          >
            {pct > 0 ? "+" : ""}{pct}%
          </span>
        )}
      </div>
      {valueTitle ? (
        <Tooltip>
          <TooltipTrigger render={amount} />
          <TooltipContent side="top" className="tabular-nums">{valueTitle}</TooltipContent>
        </Tooltip>
      ) : amount}
      {children}
    </>
  )

  const shellClass = cn(
    "admin-stat-card @container flex min-w-0 flex-col justify-between gap-3 rounded-xl border border-(--border-base) bg-(--palette-neutral-0) p-3 text-left sm:p-4",
    (href || onClick) && "cursor-pointer transition-colors hover:border-(--border-strong) focus-visible:outline-2 focus-visible:outline-offset-2",
    active && "border-(--border-strong) ring-1 ring-(--border-strong)",
    alert && "ring-1 ring-orange-300",
  )

  if (href) {
    return (
      <Link href={href} className={shellClass}>
        {body}
      </Link>
    )
  }

  if (onClick) {
    return (
      <button type="button" aria-pressed={active} onClick={onClick} className={shellClass}>
        {body}
      </button>
    )
  }

  return <div className={shellClass}>{body}</div>
}

interface AdminStatGridProps {
  children: ReactNode
  className?: string
 columns?: 3 | 4
}

export function AdminStatGrid({ children, className, columns = 4 }: AdminStatGridProps) {
 const colClass = columns === 3 ? "grid-cols-2 lg:grid-cols-3" : "grid-cols-2 xl:grid-cols-4"

  return (
    <div className={cn("grid gap-3", colClass, className)}>{children}</div>
  )
}
