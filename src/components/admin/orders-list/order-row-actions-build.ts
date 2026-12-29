import { Archive, Ban, Copy, Eye, Trash2, Truck, type AdminIconComponent } from "@/lib/admin/icons"
import type { OrderRow } from "@/features/orders/row"

export type OrderRowIconAction = {
  id: "detail" | "label" | "cancel" | "copy"
  label: string
  Icon: AdminIconComponent
}

const PRIMARY: Record<OrderRowIconAction["id"], { label: string; Icon: AdminIconComponent }> = {
  detail: { label: "View", Icon: Eye },
  label: { label: "Print label", Icon: Truck },
  cancel: { label: "Cancel order", Icon: Ban },
  copy: { label: "Copy order number", Icon: Copy },
}

export const ORDER_ROW_ARCHIVE_ACTION = { label: "Archive order", Icon: Archive }
export const ORDER_ROW_DELETE_ACTION = { label: "Delete order", Icon: Trash2 }

export function orderRowMenuFlags(order: OrderRow, archived?: boolean) {
  const canChangeStatus = order.status !== "refunded"
  const canCancel = canChangeStatus && order.status !== "cancelled" && order.status !== "delivered"
  return {
    showStatusGroup: !archived && canChangeStatus,
    showArchiveBlock: !archived,
    archivedOnlyArchive: Boolean(archived),
    canCancel,
  }
}

export function orderRowPrimaryIconActions(canCancel: boolean): OrderRowIconAction[] {
  const ids: OrderRowIconAction["id"][] = ["detail", "label"]
  if (canCancel) ids.push("cancel")
  ids.push("copy")
  return ids.map((id) => ({ id, ...PRIMARY[id] }))
}
