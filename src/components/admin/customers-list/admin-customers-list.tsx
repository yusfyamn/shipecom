"use client"

import { AdminListCard } from "@/components/admin/shared/admin-list-card"
import { AdminListToolbar } from "@/components/admin/shared/admin-list-toolbar"
import { AdminPagination } from "@/components/admin/shared/admin-pagination"
import { AdminTabs } from "@/components/admin/shared/admin-surface"
import { ListBulkBarCollapse, ListToolbarSelectTab } from "@/features/list-kit"
import { ListConfirmDialogs, type ListConfirmCopy } from "@/features/list-kit/list-confirm-dialogs"
import { CustomersBulkBar } from "./customers-bulk-bar"
import { ADMIN_CUSTOMERS_PAGE_SIZE } from "@/features/customers/filters"
import type { AdminCustomersListProps } from "@/features/customers/types"
import { CustomersListFilterToolbar } from "./customers-list-filter-toolbar"
import { CustomersTableSection } from "./customers-table-section"
import { useCustomersListController } from "./use-customers-list-controller"

export function AdminCustomersList(props: AdminCustomersListProps) {
 const ctrl = useCustomersListController(props)
 const count = ctrl.selectedIds.size
 const busy = ctrl.isPending && !ctrl.refreshing
  const confirmCopy: ListConfirmCopy = {
    bulkArchiveTitle: "Archive customers",
    bulkArchiveDescription: `Archive ${count} selected customer${count === 1 ? "" : "s"}? They move to the archived list; orders stay as-is.`,
    bulkArchiveConfirm: "Archive",
    bulkDeleteTitle: "Delete customers",
    bulkDeleteDescription: `Delete ${count} selected customer${count === 1 ? "" : "s"}? Active orders are archived; saved profiles are removed.`,
    bulkDeleteConfirm: `Delete ${count}`,
    singleArchiveTitle: "Archive customer",
    singleArchiveDescription: "Hide this customer from the active list. You can find them under Filter → Archived.",
    singleArchiveConfirm: "Archive",
    singleDeleteTitle: "Delete customer",
    singleDeleteDescription: "Archive active orders and hide this customer. The profile is not erased.",
    singleDeleteConfirm: "Delete",
  }

  return (
 <div className="flex flex-col gap-5">
 <AdminListToolbar
        searchValue={ctrl.filters.q}
        onSearchChange={(q) => {
          ctrl.resetSelection()
          ctrl.navigateFilters({ ...ctrl.filters, q, page: 1 })
        }}
        searchPlaceholder="Search email, name, phone, or ID…"
 onRefresh={ctrl.refresh}
 refreshing={ctrl.refreshing}
        lastUpdated={ctrl.lastUpdated}
        filterChips={ctrl.filterChips}
        onFilterChipRemove={ctrl.handleFilterChipRemove}
        onFilterClearAll={ctrl.resetFilters}
        actions={
          <>
 <CustomersListFilterToolbar
 scope={ctrl.filters.scope}
 segment={ctrl.filters.segment}
 dateFrom={ctrl.filters.dateFrom}
 dateTo={ctrl.filters.dateTo}
 minOrders={ctrl.filters.minOrders}
 disabled={busy}
              onNavigate={(next) => {
                ctrl.resetSelection()
                ctrl.navigateFilters({ ...ctrl.filters, ...next, page: 1 })
              }}
            />
            <AdminTabs className="gap-2">
 <ListToolbarSelectTab
 selectMode={ctrl.selectMode}
 disabled={busy}
                ariaLabelSelect="Select customers"
                ariaLabelCancel="Cancel selection"
                onToggle={() => {
                  ctrl.setSelectMode((value) => !value)
                  if (ctrl.selectMode) ctrl.clearSelection()
                }}
              />
            </AdminTabs>
          </>
        }
      />

 <AdminListCard
 footer={
          ctrl.total > ADMIN_CUSTOMERS_PAGE_SIZE ? (
            <AdminPagination
              page={ctrl.filters.page}
              totalPages={ctrl.totalPages}
              totalCount={ctrl.total}
              pageSize={ADMIN_CUSTOMERS_PAGE_SIZE}
              disabled={ctrl.isPending}
              onPageChange={(p) => {
                ctrl.resetSelection()
                ctrl.navigateFilters({ ...ctrl.filters, page: p })
              }}
            />
          ) : null
        }
      >
        <ListBulkBarCollapse open={ctrl.selectMode}>
          <CustomersBulkBar
            selectedCount={ctrl.selectedIds.size}
            selectedTotalSpent={ctrl.selectedTotalSpent}
 selectedCurrency={ctrl.selectedCurrency}
            allSelected={ctrl.allSelected}
            someSelected={ctrl.someSelected}
            bulkSaving={ctrl.bulkSaving}
            onSelectAll={ctrl.selectAll}
            onClearSelection={ctrl.clearSelection}
            onArchiveConfirm={() => ctrl.setArchiveConfirmOpen(true)}
            onDeleteConfirm={() => ctrl.setDeleteConfirmOpen(true)}
          />
        </ListBulkBarCollapse>

        <CustomersTableSection
          customers={ctrl.customers}
          loading={ctrl.loading}
          hasActiveFilter={ctrl.hasActiveFilter}
 selectMode={ctrl.selectMode}
 selectedIds={ctrl.selectedIds}
 allSelected={ctrl.allSelected}
          onToggleSelect={ctrl.toggleSelect}
          onSelectAll={ctrl.selectAll}
 onClearSelection={ctrl.clearSelection}
 onSingleArchive={ctrl.setSingleArchiveId}
          onSingleDelete={ctrl.setSingleDeleteId}
          onResetFilters={ctrl.resetFilters}
        />
      </AdminListCard>

      <ListConfirmDialogs
        copy={confirmCopy}
        selectedCount={count}
        bulkSaving={ctrl.bulkSaving}
        archiveConfirmOpen={ctrl.archiveConfirmOpen}
        setArchiveConfirmOpen={ctrl.setArchiveConfirmOpen}
        deleteConfirmOpen={ctrl.deleteConfirmOpen}
        setDeleteConfirmOpen={ctrl.setDeleteConfirmOpen}
        singleArchiveId={ctrl.singleArchiveId}
        setSingleArchiveId={ctrl.setSingleArchiveId}
        singleDeleteId={ctrl.singleDeleteId}
        setSingleDeleteId={ctrl.setSingleDeleteId}
        onBulkArchive={() => void ctrl.bulkArchive()}
        onBulkDelete={() => void ctrl.bulkDelete()}
        onArchive={ctrl.handleArchiveCustomer}
        onDelete={ctrl.handleDeleteCustomer}
      />
    </div>
  )
}
