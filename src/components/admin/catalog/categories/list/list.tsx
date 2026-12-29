"use client"

import { useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { toast } from "sonner"
import { Download, Plus, Upload } from "@/lib/admin/icons"
import { AdminIcon } from "@/components/admin/shared/admin-icon"
import { AdminListCard } from "@/components/admin/shared/admin-list-card"
import { AdminListToolbar } from "@/components/admin/shared/admin-list-toolbar"
import { AdminConfirmDialog } from "@/components/admin/shared/admin-confirm-dialog"
import { AdminToolbarPrimaryIconTab } from "@/components/admin/shared/admin-toolbar-icon-tab"
import { AdminTabs } from "@/components/admin/shared/admin-surface"
import { DropdownMenuItem } from "@/components/ui/dropdown-menu"
import {
  ListBulkBarCollapse,
  ListToolbarMoreMenu,
  ListToolbarSelectTab,
  useListRowSelection,
} from "@/features/list-kit"
import { catalogCopy } from "@/features/catalog/copy"
import { adminRoutes } from "@/config/admin-routes"
import {
  categoriesToCsv,
  filterCategoryRows,
  flattenCategories,
  hasActiveCategoryFilters,
  subtreeCounts,
  DEFAULT_CATEGORY_FILTERS,
  type CategoryFilters,
  type CategoryNode,
  type CategoryTableRow,
} from "@/features/catalog/categories/category-tree"
import {
  bulkCategoryActiveAction,
  bulkDeleteCategoriesAction,
  deleteCategoryAction,
  setCategoryActiveAction,
} from "@/features/catalog/categories/category-actions"
import { ActiveBulkBar } from "@/components/admin/catalog/active-bulk-bar"
import { CategoryFilterMenu } from "@/components/admin/catalog/categories/list/filter-menu"
import { CategoryImportDialog } from "@/components/admin/catalog/categories/list/import-dialog"
import { CategoriesTable } from "@/components/admin/catalog/categories/list/table"

const copy = catalogCopy.categories

function downloadCsv(csv: string) {
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" })
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = "shipecom-categories.csv"
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}

export function CategoriesList({
  initialNodes,
  storefrontBase,
}: {
  initialNodes: CategoryNode[]
  storefrontBase: string
}) {
  const router = useRouter()
  const [nodes, setNodes] = useState(initialNodes)

  // Server refreshes (import, bulk delete) hand us a fresh tree — adopt it.
  const [prevInitial, setPrevInitial] = useState(initialNodes)
  if (prevInitial !== initialNodes) {
    setPrevInitial(initialNodes)
    setNodes(initialNodes)
  }
  const [filters, setFilters] = useState<CategoryFilters>(DEFAULT_CATEGORY_FILTERS)
  const [deleteTarget, setDeleteTarget] = useState<CategoryTableRow | null>(null)
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false)
  const [importOpen, setImportOpen] = useState(false)
  const [saving, setSaving] = useState(false)

  const rows = useMemo(() => flattenCategories(nodes), [nodes])
  const subtree = useMemo(() => subtreeCounts(rows), [rows])
  const filtered = useMemo(() => filterCategoryRows(rows, filters, subtree), [rows, filters, subtree])
  const filteredNodes = useMemo(() => filtered.map((row) => row.category), [filtered])
  const selection = useListRowSelection(filteredNodes)
  const filteredActive = hasActiveCategoryFilters(filters) || filters.q.trim() !== ""

  function patchNode(id: string, isActive: boolean) {
    setNodes((prev) => prev.map((node) => (node.id === id ? { ...node, isActive } : node)))
  }

  async function setActive(row: CategoryTableRow, next: boolean) {
    const { category } = row
    if (category.isActive === next) return
    if (next && (subtree.get(category.id)?.published ?? 0) === 0) {
      toast.error(copy.activateBlocked)
      return
    }
    patchNode(category.id, next)
    const result = await setCategoryActiveAction(category.id, next)
    if (!result.ok) {
      patchNode(category.id, category.isActive)
      toast.error(copy.updateFailed)
      return
    }
    toast.success(next ? copy.activatedToast(category.name) : copy.deactivatedToast(category.name))
  }

  async function bulkSetActive(next: boolean) {
    const targets = selection.selectedRows.filter(
      (node) => !next || (subtree.get(node.id)?.published ?? 0) > 0,
    )
    if (targets.length === 0) {
      toast.error(copy.activateBlocked)
      return
    }
    setSaving(true)
    const result = await bulkCategoryActiveAction(targets.map((node) => node.id), next)
    setSaving(false)
    setNodes((prev) =>
      prev.map((node) => (targets.some((target) => target.id === node.id) ? { ...node, isActive: next } : node)),
    )
    toast.success(copy.bulkApplied(result.count, next))
    selection.clearSelection()
  }

  async function confirmDelete() {
    if (!deleteTarget) return
    setSaving(true)
    const result = await deleteCategoryAction(deleteTarget.category.id)
    setSaving(false)
    setDeleteTarget(null)
    if (!result.ok) {
      toast.error(result.error)
      return
    }
    setNodes((prev) => prev.filter((node) => node.id !== deleteTarget.category.id))
    toast.success(copy.deleted)
  }

  async function confirmBulkDelete() {
    setSaving(true)
    const result = await bulkDeleteCategoriesAction([...selection.selectedIds])
    setSaving(false)
    setBulkDeleteOpen(false)
    if (result.deleted > 0) {
      setNodes((prev) => prev.filter((node) => !selection.selectedIds.has(node.id)))
      // Rows the server kept (products/subcategories) come back on refresh.
      router.refresh()
      toast.success(copy.deletedCount(result.deleted))
    }
    if (result.failed > 0) toast.error(copy.deleteFailedCount(result.failed))
    selection.clearSelection()
  }

  function exportCsv() {
    if (filtered.length === 0) {
      toast.error(copy.exportEmpty)
      return
    }
    downloadCsv(categoriesToCsv(filtered, subtree))
    toast.success(copy.exported(filtered.length))
  }

  return (
    <div className="flex flex-col gap-5">
      <AdminListToolbar
        searchValue={filters.q}
        onSearchChange={(q) => setFilters((prev) => ({ ...prev, q }))}
        searchPlaceholder={copy.search}
        actions={
          <>
            <CategoryFilterMenu
              filters={filters}
              onApply={(next) => setFilters((prev) => ({ ...prev, ...next }))}
            />
            <AdminTabs className="gap-2">
              <ListToolbarSelectTab
                selectMode={selection.selectMode}
                onToggle={() => {
                  if (selection.selectMode) selection.clearSelection()
                  else selection.setSelectMode(true)
                }}
                ariaLabelSelect={copy.select}
                ariaLabelCancel={copy.cancelSelect}
              />
            </AdminTabs>
            <AdminToolbarPrimaryIconTab
              icon={Plus}
              label={copy.create}
              onClick={() => router.push(adminRoutes.categoriesCreate)}
            />
            <ListToolbarMoreMenu ariaLabel={copy.rowActions}>
              <DropdownMenuItem className="gap-2.5 text-[13px]" onClick={exportCsv}>
                <AdminIcon icon={Download} size="sm" className="shrink-0 opacity-70" aria-hidden />
                {copy.export}
              </DropdownMenuItem>
              <DropdownMenuItem className="gap-2.5 text-[13px]" onClick={() => setImportOpen(true)}>
                <AdminIcon icon={Upload} size="sm" className="shrink-0 opacity-70" aria-hidden />
                {copy.import}
              </DropdownMenuItem>
            </ListToolbarMoreMenu>
          </>
        }
      />
      <AdminListCard>
        <ListBulkBarCollapse open={selection.selectMode}>
 <ActiveBulkBar
 copy={copy}
 selectedCount={selection.selectedIds.size}
            allSelected={selection.allSelected}
            someSelected={selection.someSelected}
            saving={saving}
            onSelectAll={selection.selectAll}
            onClearSelection={selection.clearSelection}
            onSetActive={(next) => void bulkSetActive(next)}
            onDelete={() => setBulkDeleteOpen(true)}
          />
        </ListBulkBarCollapse>
        <CategoriesTable
          rows={filtered}
          subtree={subtree}
          storefrontBase={storefrontBase}
          selectMode={selection.selectMode}
          selectedIds={selection.selectedIds}
          filtered={filteredActive}
          onToggleSelect={selection.toggleSelect}
          onSetActive={(row, next) => void setActive(row, next)}
          onDelete={setDeleteTarget}
          onClearFilters={filteredActive ? () => setFilters(DEFAULT_CATEGORY_FILTERS) : undefined}
        />
      </AdminListCard>

      <CategoryImportDialog
        open={importOpen}
        onClose={() => setImportOpen(false)}
        onImported={() => router.refresh()}
      />
      <AdminConfirmDialog
        open={deleteTarget !== null}
        title={copy.deleteTitle}
        description={deleteTarget ? copy.deleteDescription(deleteTarget.category.name) : undefined}
        confirmLabel={copy.delete}
        cancelLabel={copy.cancel}
        variant="danger"
        loading={saving}
        onConfirm={() => void confirmDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
      <AdminConfirmDialog
        open={bulkDeleteOpen}
        title={copy.bulkDeleteTitle}
        description={copy.bulkDeleteDescription(selection.selectedIds.size)}
        confirmLabel={copy.delete}
        cancelLabel={copy.cancel}
        variant="danger"
        loading={saving}
        onConfirm={() => void confirmBulkDelete()}
        onCancel={() => setBulkDeleteOpen(false)}
      />
    </div>
  )
}
