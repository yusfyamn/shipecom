"use client"

import { Separator as SeparatorPrimitive } from "@base-ui/react/separator"

import { cn } from "@/lib/utils"

function Separator({
  className,
  orientation = "horizontal",
  ...props
}: SeparatorPrimitive.Props) {
  return (
    <SeparatorPrimitive
      data-slot="separator"
      orientation={orientation}
      className={cn(
        "shrink-0 bg-(--border-base) opacity-100",
        orientation === "horizontal"
          ? "h-px w-full"
          : "h-7 w-px self-center",
        className
      )}
      {...props}
    />
  )
}

export { Separator }
