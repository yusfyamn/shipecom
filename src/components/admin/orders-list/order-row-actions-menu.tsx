"use client"

import type { SyntheticEvent } from "react"
import { MoreHorizontal } from "@/lib/admin/icons"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { adminSurface } from "@/lib/admin/ui/surface-classes"
import { adminRoutes } from "@/config/admin-routes"
import { useAdminRouter } from "@/lib/admin/use-admin-router"
import { ORDER_STATUS_DOT_COLOR, ORDER_STATUS_OPTIONS } from "@/features/orders/status"
import type { OrderRow } from "@/features/orders/row"
import { toast } from "sonner"
import { orderCopy as copy } from "@/features/orders/copy"
import {
  ORDER_ROW_ARCHIVE_ACTION,
  ORDER_ROW_DELETE_ACTION,
  orderRowMenuFlags,
  orderRowPrimaryIconActions,
  type OrderRowIconAction,
} from "./order-row-actions-build"

type Props = {
  order: OrderRow
  selectMode: boolean
  archived?: boolean
  onStatusChange: (status: string) => void
  onArchive: () => void
  onDelete: () => void
}

function IconRow({ Icon, label }: Pick<OrderRowIconAction, "Icon" | "label">) {
  return (
    <>
      <Icon className="size-4 shrink-0 opacity-80" strokeWidth={1.75} aria-hidden />
      <span className="flex-1 truncate">{label}</span>
    </>
  )
}

export function OrderRowActionsMenu({
  order,
  selectMode,
  archived,
  onStatusChange,
  onArchive,
  onDelete,
}: Props) {
  const router = useAdminRouter()
  const displayNo = `#${order.displayId ?? order.id.slice(0, 8)}`
  const detailHref = adminRoutes.orderDetail(order.id)
  const flags = orderRowMenuFlags(order, archived)
  const primary = orderRowPrimaryIconActions(flags.canCancel)

  const runPrimary = (id: OrderRowIconAction["id"]) => {
    switch (id) {
      case "detail":
        router.push(detailHref)
        break
      case "label":
        window.open(detailHref, "_blank", "noopener,noreferrer")
        break
      case "cancel":
        onStatusChange("cancelled")
        break
      case "copy":
        void navigator.clipboard.writeText(displayNo).then(
 () => toast.success(copy.copied),
 () => toast.error(copy.copyFailed),
        )
        break
    }
  }

  if (selectMode) return null

  const stop = (e: SyntheticEvent) => e.stopPropagation()

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        data-skip-row-expand
        className={adminSurface.listRowActionsTrigger}
        aria-label={copy.rowActions}
        onClick={stop}
      >
        <MoreHorizontal className="size-4" strokeWidth={1.75} aria-hidden />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        sideOffset={6}
        className="admin-root admin-row-actions-menu w-52 p-1"
        onClick={stop}
        onPointerDown={stop}
      >
        {primary.map(({ id, label, Icon }) => (
          <DropdownMenuItem key={id} onClick={() => runPrimary(id)}>
            <IconRow Icon={Icon} label={label} />
          </DropdownMenuItem>
        ))}

        {flags.showStatusGroup ? (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuGroup>
              {ORDER_STATUS_OPTIONS.map((o) => (
                <DropdownMenuItem
                  key={o.value}
                  disabled={o.value === order.status}
                  onClick={() => onStatusChange(o.value)}
                >
                  <span className="flex-1 truncate">{o.label}</span>
                  <span
                    className="size-1.5 shrink-0 rounded-full"
                    style={{ backgroundColor: ORDER_STATUS_DOT_COLOR[o.value] }}
                    aria-hidden
                  />
                </DropdownMenuItem>
              ))}
            </DropdownMenuGroup>
          </>
        ) : null}

        {flags.showArchiveBlock ? (
          <>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={onArchive}>
              <IconRow Icon={ORDER_ROW_ARCHIVE_ACTION.Icon} label={ORDER_ROW_ARCHIVE_ACTION.label} />
            </DropdownMenuItem>
            <DropdownMenuItem variant="destructive" onClick={onDelete}>
              <IconRow Icon={ORDER_ROW_DELETE_ACTION.Icon} label={ORDER_ROW_DELETE_ACTION.label} />
            </DropdownMenuItem>
          </>
        ) : null}
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
