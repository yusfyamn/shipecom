"use client"

import type { ComponentProps, ReactNode } from "react"
import { TooltipContent } from "@/components/ui/tooltip"

type Props = {
  children: ReactNode
} & Pick<ComponentProps<typeof TooltipContent>, "side" | "sideOffset" | "align">

/** List toolbar hints — panel flyout tooltip chrome (Filter / Date / Select / Refresh). */
export function ListToolbarTooltipContent({
  children,
  side = "top",
  sideOffset = 6,
  align = "center",
}: Props) {
  return (
    <TooltipContent side={side} sideOffset={sideOffset} align={align}>
      {children}
    </TooltipContent>
  )
}
