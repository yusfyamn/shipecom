"use client"

import { Fragment, useState } from "react"
import { TableCell, TableRow } from "@/components/ui/table"
import { Star } from "@/lib/admin/icons"
import { formatAdminDate } from "@/lib/admin/format/locale"
import { SimpleList, type SimpleListColumn } from "@/features/list-kit/simple-list"
import { catalogCopy } from "@/features/catalog/copy"
import { catalogBases, catalogFiltersToHref, type CatalogFilters } from "@/features/catalog/filters"
import { CATALOG_PAGE_SIZE } from "@/features/catalog/page-size"
import { adminListRowHover, isInteractiveRowTarget } from "@/components/admin/shared/admin-list-utils"
import { cn } from "@/lib/utils"
import { ReviewFilterMenu } from "./reviews/filter-menu"
import { ReviewRowMenu } from "./reviews/row-menu"
import { StatusBadge } from "./status-badge"

type Page<TRow> = {
  initialFilters: CatalogFilters
  initialRows: TRow[]
  initialTotal: number
}

function columns(labels: readonly string[]): SimpleListColumn[] {
  return labels.map((label) => ({ label }))
}

function href(base: string) {
  return (filters: CatalogFilters) => catalogFiltersToHref(base, filters)
}

export type CollectionRow = {
 id: string
 title: string
 handle: string
 isActive: boolean
 productCount: number
 storefrontUrl: string
}

export type CartRow = {
 id: string
 customerName: string | null
 customerEmail: string
 kind: string
 itemsCount: number
 totalAmountMinor: number
 items: {
 variantId: string
 quantity: number
 title: string
 unitAmountMinor: number
 productId: string | null
 imageUrl: string | null
 }[]
 reminderStatus: string
 updatedAt: string
}

export type ReviewRow = {
 id: string
 productTitle: string
 customerName: string | null
 rating: number
 content: string | null
 status: string
 createdAt: string
}

const reviewStatusLabel: Record<string, string> = {
  pending: catalogCopy.reviews.statusPending,
  approved: catalogCopy.reviews.statusApproved,
  rejected: catalogCopy.reviews.statusRejected,
}

export function ReviewsList(props: Page<ReviewRow>) {
  const copy = catalogCopy.reviews
  const [openId, setOpenId] = useState<string | null>(null)
  return (
    <SimpleList
      {...props}
      pageSize={CATALOG_PAGE_SIZE}
      toHref={href(catalogBases.reviews)}
      searchPlaceholder={copy.search}
      columns={columns(copy.columns)}
      emptyIcon={Star}
      emptyTitle={copy.emptyTitle}
      emptyDescription={props.initialFilters.status === "all" ? copy.emptyDescription : copy.emptyFiltered}
      filterChips={(filters) => {
        const label = reviewStatusLabel[filters.status]
        return label ? [{ key: "status", label }] : []
      }}
      onClearFilters={(filters) => ({ ...filters, status: "all", page: 1 })}
      renderActions={({ filters, navigate, disabled }) => (
        <ReviewFilterMenu
          filters={filters}
          disabled={disabled}
          onApply={(status) => navigate({ ...filters, status, page: 1 })}
        />
      )}
      renderRow={(row) => {
        const open = openId === row.id
        const text = row.content?.trim() ?? ""
        return (
          <Fragment key={row.id}>
            <TableRow
              data-expanded={open || undefined}
              aria-expanded={text ? open : undefined}
              onClick={(event) => {
                if (!text || isInteractiveRowTarget(event.target)) return
                setOpenId(open ? null : row.id)
              }}
              className={cn(text && "cursor-pointer", adminListRowHover)}
            >
              <TableCell>{row.productTitle}</TableCell>
              <TableCell>
                <span className="block">{row.customerName ?? "—"}</span>
                {text ? (
                  <span className="mt-0.5 block max-w-md truncate text-[13px] leading-snug text-muted-foreground">{text}</span>
                ) : null}
              </TableCell>
              <TableCell>{row.rating}/5</TableCell>
              <TableCell><StatusBadge status={row.status} /></TableCell>
              <TableCell>{formatAdminDate(row.createdAt)}</TableCell>
              <TableCell className="w-12 text-right">
                <ReviewRowMenu id={row.id} status={row.status} />
              </TableCell>
            </TableRow>
            {open && text ? (
              <TableRow className="hover:bg-transparent">
                <TableCell colSpan={6} className="bg-(--admin-shell-bg) whitespace-pre-wrap text-body-regular">
                  {text}
                </TableCell>
              </TableRow>
            ) : null}
          </Fragment>
        )
      }}
    />
  )
}

export type CampaignRow = {
 id: string
 code: string
 name: string | null
 application: string
  method: string
  value: number
  minSubtotalMinor: number | null
  buyQuantity: number | null
  getQuantity: number | null
  scope: string
 usageCount: number
 usageLimit: number | null
 status: string
 state: "active" | "scheduled" | "expired" | "disabled"
 startsAt: string | null
 endsAt: string | null
}

export { CampaignsList } from "@/components/admin/catalog/campaigns/list/list"
