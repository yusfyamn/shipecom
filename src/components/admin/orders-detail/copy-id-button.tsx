"use client"

import { Copy } from "@/lib/admin/icons"
import { toast } from "sonner"
import { cn } from "@/lib/utils"

export function CopyIdButton({
  label,
  value,
  valueClassName,
}: {
  label: string
  value: string
  valueClassName?: string
}) {
  return (
    <button
      type="button"
      className="group flex min-h-9 w-full items-center justify-between gap-3 text-left text-body-regular"
      onClick={() => {
        void navigator.clipboard.writeText(value)
        toast.success(`${label} copied`)
      }}
    >
      <span className="shrink-0 text-muted-foreground">{label}</span>
      <span
        className={cn(
          "inline-flex min-w-0 items-center gap-1.5 text-caption-1-regular text-foreground",
          !valueClassName && "font-mono",
        )}
      >
        <span className={cn("truncate text-body-regular", valueClassName)}>{value}</span>
        <Copy className="h-3 w-3 shrink-0 opacity-40 group-hover:opacity-100" />
      </span>
    </button>
  )
}
