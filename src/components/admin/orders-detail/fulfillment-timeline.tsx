"use client"

import { orderStatusLabel } from "@/features/orders/status"
import { orderCopy as copy } from "@/features/orders/copy"
import { cn } from "@/lib/utils"

const FULFILLMENT_STEP_VALUES = ["pending", "processing", "shipped", "delivered"] as const

export function FulfillmentTimeline({ status }: { status: string }) {
  if (status === "cancelled" || status === "refunded") {
    return (
      <p className={cn("text-body-medium", status === "refunded" ? "text-orange-800" : "text-red-700")}>
        {orderStatusLabel(status)} {copy.detail.closed}
      </p>
    )
  }

  const idx = FULFILLMENT_STEP_VALUES.findIndex((value) => value === status)
  const active = idx >= 0 ? idx : 0

  return (
    <ol className="grid grid-cols-4 gap-1">
      {FULFILLMENT_STEP_VALUES.map((value, i) => {
        const done = i <= active
        return (
          <li key={value} className="min-w-0">
            <div className={cn("h-1.5 rounded-full", done ? "bg-foreground" : "bg-[var(--border-base)]")} />
            <p
              className={cn(
                "mt-1.5 truncate text-center text-[10px] font-medium leading-tight tracking-tight",
                done ? "text-foreground" : "text-muted-foreground",
              )}
              title={orderStatusLabel(value)}
            >
              {orderStatusLabel(value)}
            </p>
          </li>
        )
      })}
    </ol>
  )
}
