"use client"

import { Package as SectionIcon } from "lucide-react"
import { ShoppingBag } from "@/lib/admin/icons"
import { formatCurrency, orderItemQuantityTotal } from "@/components/admin/order-list/list-display"
import type { OrderItem } from "@/components/admin/order-list/types"
import { DetailInsetList, DetailRow, DetailSection } from "./detail-section"
import type { OrderDetailMeta, OrderDetailOrder } from "./types"
import { orderCopy as copy } from "@/features/orders/copy"

function lineTotal(item: OrderItem): number | null {
  const unit = item.price ?? item.unitPriceAmount
  if (unit == null) return null
  return unit * item.quantity
}

export function OrderDetailItemsSection({ order, meta }: { order: OrderDetailOrder; meta: OrderDetailMeta }) {
  const items = (order.items ?? []) as OrderItem[]
  const itemCount = orderItemQuantityTotal(items) || order.itemCount
  const shipping = meta.shippingMinor ?? meta.shippingAmount ?? 0
  const discountAmount = meta.discountMinor ?? meta.discountAmount ?? 0
  const fromLines = items.reduce((sum, item) => {
    const unit = item.price ?? item.unitPriceAmount
    return unit == null ? sum : sum + unit * item.quantity
  }, 0)
  const subtotal = fromLines > 0 ? fromLines : (meta.subtotalAmount ?? order.totalAmount)
  const hasDiscount = discountAmount > 0 || Boolean(meta.promoCode)

  return (
 <DetailSection icon={SectionIcon} title={copy.detail.products(itemCount)}>
 <DetailInsetList>
 {items.length === 0 ? (
 <p className="py-4 text-center text-body-regular italic text-muted-foreground">{copy.detail.noItems}</p>
        ) : (
          items.map((item, i) => {
            const unitPrice = item.price ?? item.unitPriceAmount
            const total = lineTotal(item)
            const photo = item.imageUrl ?? item.thumbnailUrl
            return (
              <div key={i} className="flex gap-3 py-3 first:pt-0 last:pb-0">
                <div className="flex aspect-[3/4] w-14 shrink-0 items-center justify-center overflow-hidden rounded-md border border-border/30 bg-muted">
                  {photo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={photo} alt="" className="size-full object-cover" />
                  ) : (
                    <ShoppingBag className="h-4 w-4 text-muted-foreground" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-body-medium text-foreground">
                    {item.name ?? item.variantId ?? copy.detail.product}
                  </p>
                  <p className="mt-0.5 text-caption-1-regular text-muted-foreground">
                    {item.quantity} × {unitPrice != null ? formatCurrency(unitPrice, order.currencyCode) : "—"}
                    {item.sku ? <> {copy.detail.sku} {item.sku}</> : null}
                  </p>
                </div>
                <div className="shrink-0 text-right">
                  <p className="text-body-semibold tabular-nums text-foreground">
                    {total != null ? formatCurrency(total, order.currencyCode) : "—"}
                  </p>
                </div>
              </div>
            )
          })
        )}
      </DetailInsetList>

      <div className="mt-4 space-y-1 border-t border-border/40 pt-4">
 <DetailRow label={copy.detail.subtotal} value={formatCurrency(subtotal, order.currencyCode)} />
 {shipping > 0 ? <DetailRow label={copy.detail.shippingRow} value={formatCurrency(shipping, order.currencyCode)} /> : null}
        {hasDiscount ? (
          <DetailRow
            label={copy.detail.discount}
            value={
              <span className="text-emerald-600">
                −{formatCurrency(discountAmount, order.currencyCode)}
                {meta.promoCode ? ` · ${meta.promoCode}` : ""}
              </span>
            }
          />
        ) : null}
        <div className="mt-2 flex items-center justify-between gap-4 border-t border-border/40 pt-2">
          <span className="text-body-semibold text-foreground">{copy.detail.orderTotal}</span>
          <span className="text-headline-bold tabular-nums text-foreground">
            {formatCurrency(order.totalAmount, order.currencyCode)}
          </span>
        </div>
      </div>
    </DetailSection>
  )
}
