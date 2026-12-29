"use client"

import { DetailHeading } from "@/components/admin/shared/detail-heading"
import { MapPin, ReceiptText, UserRound } from "lucide-react"
import { Mail, Phone } from "@/lib/admin/icons"
import { AdminCard } from "@/components/admin/shared/admin-surface"
import { customerTypeBadge } from "@/components/admin/order-list/list-display"
import type { OrderDetailOrder } from "./types"
import { orderCopy as copy } from "@/features/orders/copy"

export function OrderDetailCustomerCard({ order }: { order: OrderDetailOrder }) {
  return (
 <AdminCard className="admin-form-card admin-order-detail-card flex min-w-0 w-full flex-col">
 <div className="grid grid-cols-1 divide-y divide-border/40 sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-3">
          <div className="flex min-w-0 flex-col p-4 [overflow-wrap:anywhere]">
 <div className="mb-3"><DetailHeading icon={MapPin} title={copy.detail.shipping} /></div>
 <p className="text-body-regular text-muted-foreground">
 {order.shippingLabel ? copy.detail.shippingWithLabel(order.shippingLabel) : copy.detail.noAddress}
 </p>
 {order.cargoCompany ? (
 <p className="mt-1 text-caption-1-regular text-muted-foreground">{copy.detail.carrier} {order.cargoCompany}</p>
 ) : null}
 </div>
 <div className="flex min-w-0 flex-col p-4 [overflow-wrap:anywhere]">
 <div className="mb-3"><DetailHeading icon={ReceiptText} title={copy.detail.billing} /></div>
 <p className="text-body-regular text-muted-foreground">
 {copy.detail.billingNote}
 </p>
 </div>
 <div className="flex min-w-0 flex-col p-4 [overflow-wrap:anywhere] sm:col-span-2 lg:col-span-1">
 <div className="mb-3"><DetailHeading icon={UserRound} title={copy.detail.customer} /></div>
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <p className="text-body-medium text-foreground">{order.customerName || "—"}</p>
                {customerTypeBadge(order.customerType ?? undefined)}
              </div>
              {order.customerEmail ? (
                <a
                  href={`mailto:${order.customerEmail}`}
                  className="flex items-center gap-1.5 text-body-regular text-muted-foreground hover:text-foreground"
                >
                  <Mail className="h-3.5 w-3.5 shrink-0" />
                  <span className="break-all">{order.customerEmail}</span>
                </a>
              ) : null}
              <p className="flex items-center gap-1.5 text-body-regular text-muted-foreground">
                <Phone className="h-3.5 w-3.5 shrink-0 opacity-40" />
                {copy.detail.noPhone}
              </p>
            </div>
          </div>
 </div>
 </AdminCard>
  )
}
