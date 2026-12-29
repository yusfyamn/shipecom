"use client"

import { History as SectionIcon } from "lucide-react"
import { formatOrderListDateTime } from "@/components/admin/order-list/list-display"
import { cn } from "@/lib/utils"
import { DetailSection } from "./detail-section"
import { orderCopy as copy } from "@/features/orders/copy"
import type { OrderActivityItem } from "./types"

const ACTIVITY_TONE_DOT: Record<OrderActivityItem["tone"], string> = {
  default: "bg-foreground",
  amber: "bg-amber-500",
  blue: "bg-blue-500",
  emerald: "bg-emerald-500",
  violet: "bg-violet-500",
  red: "bg-red-500",
  purple: "bg-purple-500",
  rose: "bg-rose-500",
  orange: "bg-orange-500",
}

export function OrderDetailActivitySection({ activity }: { activity: OrderActivityItem[] }) {
  return (
 <DetailSection icon={SectionIcon} title={copy.detail.activity}>
 {activity.length === 0 ? (
 <p className="text-body-regular text-muted-foreground">{copy.detail.noActivity}</p>
      ) : (
        <ol className="space-y-3">
          {activity.map((item) => (
            <li key={item.id} className="flex gap-3 text-body-regular">
              <span className={cn("mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full", ACTIVITY_TONE_DOT[item.tone])} />
              <div className="min-w-0">
                <p className="text-body-medium text-foreground">{item.title}</p>
                <p className="text-caption-1-regular text-muted-foreground">{formatOrderListDateTime(item.at)}</p>
                {item.detail ? (
                  <p className="mt-0.5 text-caption-1-regular text-muted-foreground">{item.detail}</p>
                ) : null}
              </div>
            </li>
          ))}
        </ol>
      )}
    </DetailSection>
  )
}
