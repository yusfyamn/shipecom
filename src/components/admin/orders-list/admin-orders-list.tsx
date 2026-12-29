"use client"

import { AdminListCard } from "@/components/admin/shared/admin-list-card"
import { AdminPagination } from "@/components/admin/shared/admin-pagination"
import type { AdminOrdersFilters } from "@/features/orders/filters"
import { ListBulkBarCollapse } from "@/features/list-kit"
import { ORDERS_PAGE_SIZE } from "./constants"
import { OrdersBulkBar } from "./orders-bulk-bar"
import { OrdersDesktopTable } from "./orders-desktop-table"
import { OrdersListDialogs } from "./orders-list-dialogs"
import { OrdersMobileSection } from "./orders-mobile-section"
import { OrdersStatCards } from "./orders-stat-cards"
import { OrdersToolbar } from "./orders-toolbar"
import type { AdminOrdersListProps } from "./types"
import { useOrdersListController } from "./use-orders-list-controller"

export function AdminOrdersList(props: AdminOrdersListProps) {
  const ctrl = useOrdersListController(props)

  const navigateWithScopeReset = (next: AdminOrdersFilters) => {
    if (next.scope !== ctrl.filters.scope) {
      ctrl.setSelectMode(false)
      ctrl.clearSelection()
    }
    ctrl.navigateFilters(next)
  }

  const toggleSelectMode = () => {
    if (ctrl.selectMode) ctrl.clearSelection()
    else ctrl.setSelectMode(true)
  }

  return (
    <div className="flex flex-col gap-5">
      <OrdersStatCards
        summary={ctrl.summary}
        filters={ctrl.filters}
        isOverviewActive={ctrl.isOverviewActive}
        onResetFilters={ctrl.resetFilters}
        onNavigate={ctrl.navigateFilters}
      />

      <OrdersToolbar
        filters={ctrl.filters}
        filtersRef={ctrl.filtersRef}
        loading={ctrl.loading}
        isPending={ctrl.isPending}
        refreshing={ctrl.refreshing}
        lastUpdated={ctrl.lastUpdated}
        isArchivedList={ctrl.isArchivedList}
        selectMode={ctrl.selectMode}
        filterChips={ctrl.filterChips}
        onNavigate={navigateWithScopeReset}
        onRefresh={ctrl.refresh}
        onResetFilters={ctrl.resetFilters}
        onFilterChipRemove={ctrl.handleFilterChipRemove}
        onToggleSelectMode={toggleSelectMode}
        onOpenCreate={() => ctrl.setCreateOrderOpen(true)}
        onOpenExport={() => ctrl.setExportOpen(true)}
      />

 <AdminListCard
 footer={
          ctrl.total > ORDERS_PAGE_SIZE ? (
            <AdminPagination
              page={ctrl.filters.page}
              totalPages={ctrl.totalPages}
              totalCount={ctrl.total}
              pageSize={ORDERS_PAGE_SIZE}
              disabled={ctrl.isPending}
              onPageChange={(p) => ctrl.navigateFilters({ ...ctrl.filters, page: p })}
            />
          ) : null
        }
      >
        {!ctrl.isArchivedList ? (
          <ListBulkBarCollapse open={ctrl.selectMode}>
            <OrdersBulkBar
              orders={ctrl.orders}
              selectedIds={ctrl.selectedIds}
              allSelected={ctrl.allSelected}
              someSelected={ctrl.someSelected}
              bulkSaving={ctrl.bulkSaving}
              onSelectAll={ctrl.selectAll}
              onClearSelection={ctrl.clearSelection}
              onArchiveConfirm={() => ctrl.setArchiveConfirmOpen(true)}
              onDeleteConfirm={() => ctrl.setDeleteConfirmOpen(true)}
            />
          </ListBulkBarCollapse>
        ) : null}

        <OrdersDesktopTable
          orders={ctrl.orders}
          filters={ctrl.filters}
          loading={ctrl.loading}
          isArchivedList={ctrl.isArchivedList}
          hasActiveFilter={ctrl.hasActiveFilter}
          selectMode={ctrl.selectMode}
          selectedIds={ctrl.selectedIds}
          onSort={ctrl.handleSortColumn}
          onToggleSelect={ctrl.toggleSelect}
          onResetFilters={ctrl.resetFilters}
          onStatusChange={ctrl.handleStatusChange}
          onArchiveRow={ctrl.setSingleArchiveId}
          onDeleteRow={ctrl.setSingleDeleteId}
        />

        <OrdersMobileSection
          orders={ctrl.orders}
          loading={ctrl.loading}
          isArchivedList={ctrl.isArchivedList}
          hasActiveFilter={ctrl.hasActiveFilter}
          selectMode={ctrl.selectMode}
          selectedIds={ctrl.selectedIds}
          onToggleSelect={ctrl.toggleSelect}
          onResetFilters={ctrl.resetFilters}
        />
      </AdminListCard>

      <OrdersListDialogs
        filters={ctrl.filters}
        selectedCount={ctrl.selectedIds.size}
        someSelected={ctrl.someSelected}
        selectedIds={[...ctrl.selectedIds]}
        createOrderOpen={ctrl.createOrderOpen}
        setCreateOrderOpen={ctrl.setCreateOrderOpen}
        exportOpen={ctrl.exportOpen}
        setExportOpen={ctrl.setExportOpen}
        bulkSaving={ctrl.bulkSaving}
        archiveConfirmOpen={ctrl.archiveConfirmOpen}
        setArchiveConfirmOpen={ctrl.setArchiveConfirmOpen}
        deleteConfirmOpen={ctrl.deleteConfirmOpen}
        setDeleteConfirmOpen={ctrl.setDeleteConfirmOpen}
        singleArchiveId={ctrl.singleArchiveId}
        setSingleArchiveId={ctrl.setSingleArchiveId}
        singleDeleteId={ctrl.singleDeleteId}
        setSingleDeleteId={ctrl.setSingleDeleteId}
        onCreated={ctrl.refresh}
        onBulkArchive={() => void ctrl.bulkArchive()}
        onBulkDelete={() => void ctrl.bulkDelete()}
        onArchive={ctrl.handleArchive}
        onDelete={ctrl.handleDelete}
      />
    </div>
  )
}
