import type { OrderRecord } from "@/server/db/types"
import type { OrderFinancialMeta } from "@/components/admin/order-list/types"

export type OrderDetailOrder = OrderRecord

export type OrderActivityItem = {
  id: string
  title: string
  at: string
  tone: "default" | "amber" | "blue" | "emerald" | "violet" | "red" | "purple" | "rose" | "orange"
  detail?: string
}

export type OrderDetailMeta = OrderFinancialMeta & {
  adminNotes?: { emailSent?: boolean; whatsappContacted?: boolean }
  refund?: {
    refundedAt?: string
    reason?: string | null
    stockRestored?: boolean
  }
  confirmationEmail?: { status?: string; sentAt?: string }
  shippingMinor?: number
  discountMinor?: number
}
