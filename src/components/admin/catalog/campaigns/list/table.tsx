"use client"

import { Megaphone } from "@/lib/admin/icons"
import { adminListRowHover, adminListRowPad, isInteractiveRowTarget } from "@/components/admin/shared/admin-list-utils"
import { adminSurface } from "@/lib/admin/ui/surface-classes"
import { useAdminRouter } from "@/lib/admin/use-admin-router"
import { Table, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ListTableBody } from "@/features/list-kit/list-table-body"
import { cn } from "@/lib/utils"
import { formatPrice } from "@/lib/utils"
import { formatAdminDate } from "@/lib/admin/format/locale"
import { catalogCopy } from "@/features/catalog/copy"
import { adminRoutes } from "@/config/admin-routes"
import { CampaignRowMenu } from "@/components/admin/catalog/campaigns/list/row-menu"
import { CampaignStatusMenu } from "@/components/admin/catalog/campaigns/list/status-menu"
import type { CampaignState } from "@/components/admin/catalog/campaigns/list/status"
import type { CampaignRow } from "@/components/admin/catalog/lists"

const copy = catalogCopy.campaigns

function discountLabel(row: CampaignRow): string {
  if (row.method === "percent") return `${row.value}%`
  if (row.method === "amount_off" && row.minSubtotalMinor) return `${formatPrice(row.value)} / ${formatPrice(row.minSubtotalMinor)}`
  if (row.method === "buy_x_get_y") return `${row.buyQuantity ?? 0}+${row.getQuantity ?? 0}`
  return formatPrice(row.value)
}

function scopeLabel(row: CampaignRow): string {
 if (row.scope === "products") return copy.scopeProducts
 if (row.scope === "collection") return copy.scopeCollection
 return copy.scopeOrder
}

function scheduleLabel(row: CampaignRow): string {
 if (!row.startsAt && !row.endsAt) return copy.unlimited
 const start = row.startsAt ? formatAdminDate(row.startsAt) : ""
 const end = row.endsAt ? formatAdminDate(row.endsAt) : copy.unlimited
 return start ? `${start} – ${end}` : end
}

export function CampaignsTable({
 rows,
 loading,
 filtered,
 onSetStatus,
 onDelete,
 onClearFilters,
}: {
 rows: CampaignRow[]
 loading: boolean
 filtered: boolean
 onSetStatus: (row: CampaignRow, next: "active" | "disabled") => void
 onDelete: (row: CampaignRow) => void
 onClearFilters?: () => void
}) {
 const router = useAdminRouter()
 const columns = copy.columns
 const pad = adminListRowPad.collapsed

 return (
 <div className="hidden lg:block">
 <Table>
 <TableHeader>
 <TableRow className="bg-(--table-header-bg) hover:bg-(--table-header-bg)">
 <TableHead className={adminSurface.tableHeadList}>{columns[0]}</TableHead>
 <TableHead className={adminSurface.tableHeadList}>{columns[1]}</TableHead>
 <TableHead className={cn(adminSurface.tableHeadList, adminSurface.tableColHideMd)}>{columns[2]}</TableHead>
 <TableHead className={adminSurface.tableHeadList}>{columns[3]}</TableHead>
 <TableHead className={cn(adminSurface.tableHeadList, adminSurface.tableColHideMd)}>{columns[4]}</TableHead>
 <TableHead className={adminSurface.tableHeadList}>{columns[5]}</TableHead>
 <TableHead className={cn(adminSurface.tableHeadList, adminSurface.tableColActions)}>
 <span className="sr-only">{copy.rowActions}</span>
 </TableHead>
 </TableRow>
 </TableHeader>
 <ListTableBody
 loading={loading}
 empty={rows.length === 0}
 colSpan={7}
 emptyIcon={Megaphone}
 emptyTitle={filtered ? copy.noResultsTitle : copy.emptyTitle}
 emptyDescription={filtered ? copy.noResultsDescription : copy.emptyDescription}
 onClearFilters={onClearFilters}
 >
 {rows.map((row) => {
 const href = adminRoutes.campaignEdit(row.id)
 const state: CampaignState = row.state
 const title = row.name?.trim() || row.code
 return (
 <tr
 key={row.id}
 data-slot="table-row"
 onClick={(event) => {
 if (isInteractiveRowTarget(event.target)) return
 router.push(href)
 }}
 className={cn("cursor-pointer border-b transition-colors", adminListRowHover)}
 >
 <td className={cn(pad, "min-w-0 align-middle")}>
 <span className="block min-w-0 truncate text-body-medium" title={title}>
 {title}
 </span>
 <span className={cn(adminSurface.tableMobileOnly, "font-mono")}>{row.code}</span>
 </td>
 <td className={cn(pad, "align-middle")}>
 <span className="text-body-regular tabular-nums">{discountLabel(row)}</span>
 <span className="block text-caption-2-regular text-muted-foreground">
 {row.application === "automatic" ? copy.automatic : row.code}
 </span>
 </td>
 <td className={cn(pad, adminSurface.tableColHideMd, "align-middle text-body-regular text-muted-foreground")}>
 {scopeLabel(row)}
 </td>
 <td className={cn(pad, "align-middle tabular-nums text-body-regular")}>
 {row.usageLimit == null ? row.usageCount.toLocaleString("en-US") : `${row.usageCount.toLocaleString("en-US")}/${row.usageLimit.toLocaleString("en-US")}`}
 </td>
 <td className={cn(pad, adminSurface.tableColHideMd, "align-middle text-caption-2-regular text-muted-foreground")}>
 {scheduleLabel(row)}
 </td>
 <td className={cn(pad, "align-middle")} data-skip-row-expand>
 <CampaignStatusMenu state={state} onSetStatus={(next) => onSetStatus(row, next)} />
 </td>
 <td className={cn(pad, adminSurface.tableColActions, "align-middle")} data-skip-row-expand>
 <div className="flex w-full justify-end pe-2.5">
 <CampaignRowMenu onEdit={() => router.push(href)} onDelete={() => onDelete(row)} />
 </div>
 </td>
 </tr>
 )
 })}
 </ListTableBody>
 </Table>
 </div>
 )
}
