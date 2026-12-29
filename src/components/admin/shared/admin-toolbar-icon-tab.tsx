"use client"

import type { ComponentProps } from "react"
import { AdminTab } from "@/components/admin/shared/admin-surface"
import type { AdminIconComponent } from "@/lib/admin/icons"
import { AdminIcon } from "@/components/admin/shared/admin-icon"
import { Tooltip, TooltipTrigger } from "@/components/ui/tooltip"
import { ListToolbarTooltipContent } from "@/features/list-kit"
import { cn } from "@/lib/utils"

type AdminToolbarIconTabProps = {
  icon: AdminIconComponent
  /** Tooltip + accessibility */
  label: string
  active?: boolean
  disabled?: boolean
  onClick?: () => void
  className?: string
  iconClassName?: string
} & Pick<ComponentProps<"button">, "type">

/** List toolbar — icon + description on hover (Export, Select etc.) */
export function AdminToolbarIconTab({
  icon,
  label,
  active,
  disabled,
  onClick,
  className,
  iconClassName,
  type = "button",
}: AdminToolbarIconTabProps) {
  return (
    <Tooltip>
      <TooltipTrigger
        render={
          <AdminTab
            type={type}
            active={active}
            disabled={disabled}
            aria-label={label}
            className={cn("admin-tab--icon-only w-8 min-w-8 gap-0 p-0", className)}
            onClick={onClick}
          />
        }
      >
        <AdminIcon icon={icon} size="sm" className={cn("shrink-0", iconClassName)} aria-hidden />
      </TooltipTrigger>
      <ListToolbarTooltipContent>{label}</ListToolbarTooltipContent>
    </Tooltip>
  )
}

type AdminToolbarPrimaryIconTabProps = {
  icon: AdminIconComponent
  label: string
  /** When a short label is present — tooltip + aria-label */
  hint?: string
  disabled?: boolean
  onClick?: () => void
  className?: string
  iconClassName?: string
}

/** List toolbar — primary CTA, icon + text (Create product, Manual order etc.) */
export function AdminToolbarPrimaryIconTab({
  icon,
  label,
  hint,
  disabled,
  onClick,
  className,
  iconClassName,
}: AdminToolbarPrimaryIconTabProps) {
  const a11y = hint ?? label
  return (
    <button
      type="button"
      disabled={disabled}
      aria-label={a11y}
      title={a11y}
      className={cn("admin-btn-primary admin-btn-primary--sm shrink-0", className)}
      onClick={onClick}
    >
      <AdminIcon icon={icon} size="sm" className={cn("shrink-0", iconClassName)} aria-hidden />
      <span>{label}</span>
    </button>
  )
}
