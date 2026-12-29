"use client"

import type { SVGProps } from "react"
import {
  ADMIN_ICON_STROKE,
  ADMIN_ICON_STROKE_BOLD,
  type AdminIconComponent,
} from "@/lib/admin/icons"
import { cn } from "@/lib/utils"

export type AdminIconSize = "nav" | "xs" | "sm" | "md" | "lg"

const SIZE_CLASS: Record<Exclude<AdminIconSize, "nav">, string> = {
 xs: "size-3",
 sm: "size-3.5",
 md: "size-4",
 lg: "size-5",
}

export type AdminIconProps = {
  icon: AdminIconComponent
  size?: AdminIconSize
  strokeWidth?: number
  className?: string
} & Omit<SVGProps<SVGSVGElement>, "ref">

/** Same stroke / scale rhythm as sidebar across admin */
export function AdminIcon({
  icon: Icon,
  size = "md",
  strokeWidth = ADMIN_ICON_STROKE,
  className,
  ...props
}: AdminIconProps) {
  if (size === "nav") {
    return (
 <span className="admin-nav-link__icon flex size-[1.0625rem] shrink-0 items-center justify-center text-[color-mix(in_srgb,var(--nx-600)_88%,var(--palette-neutral-0))]" aria-hidden>
 <Icon
 className={cn("size-[1.0625rem] shrink-0", className)}
          strokeWidth={strokeWidth === ADMIN_ICON_STROKE ? ADMIN_ICON_STROKE_BOLD : strokeWidth}
          {...props}
        />
      </span>
    )
  }

  return (
    <Icon
      className={cn("shrink-0", SIZE_CLASS[size], className)}
      strokeWidth={strokeWidth}
      aria-hidden={props["aria-hidden"] ?? true}
      {...props}
    />
  )
}
