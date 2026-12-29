import type { OrderItem, OrderFinancialMeta, ShippingAddress } from "@/components/admin/order-list/types"
import type { AdminOrderListItem } from "@/features/orders/types"

type AdminNotes = { emailSent?: boolean; whatsappContacted?: boolean }

export type OrderRow = Omit<
  AdminOrderListItem,
  "items" | "shippingAddress" | "billingAddress" | "metadata"
> & {
  items: OrderItem[]
  shippingAddress?: ShippingAddress | null
  billingAddress?: ShippingAddress | null
  metadata?: ({ adminNotes?: AdminNotes } & OrderFinancialMeta) | null
}
