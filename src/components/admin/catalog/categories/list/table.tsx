"use client"

import { ChevronRight, FolderTree } from "@/lib/admin/icons"
import { AdminIcon } from "@/components/admin/shared/admin-icon"
import { adminListRowHover, adminListRowPad, isInteractiveRowTarget } from "@/components/admin/shared/admin-list-utils"
import { AdminSelectBox } from "@/components/admin/shared/admin-select-box"
import { adminSurface } from "@/lib/admin/ui/surface-classes"
import { useAdminRouter } from "@/lib/admin/use-admin-router"
import { Badge } from "@/components/ui/badge"
import { Table, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { ListSelectSlot, ListTableSelectShell } from "@/features/list-kit"
import { ListTableBody } from "@/features/list-kit/list-table-body"
import { cn } from "@/lib/utils"
import { catalogCopy } from "@/features/catalog/copy"
import { adminRoutes } from "@/config/admin-routes"
import { visibleOnStore, type CategoryTableRow } from "@/features/catalog/categories/category-tree"
import { CategoryRowMenu } from "@/components/admin/catalog/categories/list/row-menu"
import { CategoryStatusMenu } from "@/components/admin/catalog/categories/list/status-menu"

const copy = catalogCopy.categories

function ChildrenPreview({ row }: { row: CategoryTableRow }) {
  if (row.depth > 0 || row.children.length === 0) return <span className="text-muted-foreground">—</span>
  const [first, ...rest] = row.children
  return (
    <div className="flex min-w-0 items-center gap-1" title={row.children.map((child) => child.name).join(", ")}>
      <Badge variant="outline" className="admin-status-badge admin-category-badge max-w-full">
        <span className="truncate">{first!.name}</span>
      </Badge>
      {rest.length > 0 ? (
        <Badge variant="outline" className="admin-status-badge admin-category-badge shrink-0">
          +{rest.length}
        </Badge>
      ) : null}
    </div>
  )
}

export function CategoriesTable({
  rows,
  subtree,
  storefrontBase,
  selectMode,
  selectedIds,
  filtered,
  onToggleSelect,
  onSetActive,
  onDelete,
  onClearFilters,
}: {
  rows: CategoryTableRow[]
  subtree: Map<string, { published: number; direct: number }>
  storefrontBase: string
  selectMode: boolean
  selectedIds: Set<string>
  filtered: boolean
  onToggleSelect: (id: string) => void
  onSetActive: (row: CategoryTableRow, next: boolean) => void
  onDelete: (row: CategoryTableRow) => void
  onClearFilters?: () => void
}) {
  const router = useAdminRouter()
  const columns = copy.columns
  const pad = adminListRowPad.collapsed

  return (
    <div className="hidden lg:block">
      <ListTableSelectShell active={selectMode}>
        <Table>
          <TableHeader>
            <TableRow className="bg-(--table-header-bg) hover:bg-(--table-header-bg)">
              <TableHead className={adminSurface.tableHeadList}>
                <div className="flex min-w-0 items-center">
                  <ListSelectSlot active={selectMode} />
                  {columns[0]}
                </div>
              </TableHead>
              <TableHead className={cn(adminSurface.tableHeadList, adminSurface.tableColHideMd)}>{columns[1]}</TableHead>
              <TableHead className={adminSurface.tableHeadList}>{columns[2]}</TableHead>
              <TableHead className={adminSurface.tableHeadList}>{columns[3]}</TableHead>
              <TableHead className={cn(adminSurface.tableHeadList, adminSurface.tableColHideLg)}>{columns[4]}</TableHead>
              <TableHead className={cn(adminSurface.tableHeadList, adminSurface.tableColActions)}>
                <span className="sr-only">{copy.rowActions}</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <ListTableBody
            loading={false}
            empty={rows.length === 0}
            colSpan={6}
            emptyIcon={FolderTree}
            emptyTitle={filtered ? copy.noResultsTitle : copy.emptyTitle}
            emptyDescription={filtered ? copy.noResultsDescription : copy.emptyDescription}
            onClearFilters={onClearFilters}
          >
            {rows.map((row) => {
              const { category } = row
              const counts = subtree.get(category.id) ?? { published: 0, direct: 0 }
              const visible = visibleOnStore(row, counts.published)
              const href = adminRoutes.categoryEdit(category.id)
              return (
                <tr
                  key={category.id}
                  data-slot="table-row"
                  onClick={(event) => {
                    if (isInteractiveRowTarget(event.target)) return
                    if (selectMode) onToggleSelect(category.id)
                    else router.push(href)
                  }}
                  className={cn("cursor-pointer border-b transition-colors", adminListRowHover)}
                >
                  <td className={cn(pad, "min-w-0 align-middle")}>
                    <div className="flex min-w-0 items-center" style={{ paddingLeft: row.depth > 0 ? `${row.depth * 14}px` : undefined }}>
                      <ListSelectSlot active={selectMode} ariaHidden={!selectMode}>
                        <button
                          type="button"
                          data-skip-row-expand
                          onClick={(event) => {
                            event.stopPropagation()
                            onToggleSelect(category.id)
                          }}
                          className="flex size-6 shrink-0 items-center justify-center"
                          aria-label={selectedIds.has(category.id) ? copy.deselectRow : copy.selectRow}
                        >
                          <AdminSelectBox checked={selectedIds.has(category.id)} />
                        </button>
                      </ListSelectSlot>
                      {row.depth > 0 ? (
                        <AdminIcon icon={ChevronRight} size="sm" className="shrink-0 text-muted-foreground/70" aria-hidden />
                      ) : null}
                      <span className="min-w-0 flex-1 truncate text-body-medium" title={category.name}>
                        {category.name}
                      </span>
                    </div>
                    <span className={cn(adminSurface.tableMobileOnly, "font-mono")}>/{category.handle}</span>
                  </td>
                  <td className={cn(pad, adminSurface.tableColHideMd, "min-w-0 align-middle")}>
                    <span className="block truncate font-mono text-caption-2-regular text-muted-foreground" title={category.handle}>
                      {category.handle}
                    </span>
                  </td>
                  <td className={cn(pad, "align-middle")} data-skip-row-expand>
                    <CategoryStatusMenu
                      isActive={category.isActive}
                      visible={visible}
                      onSetActive={(next) => onSetActive(row, next)}
                    />
                  </td>
                  <td className={cn(pad, "align-middle tabular-nums text-body-regular")}>
                    <div className="flex min-w-0 flex-col gap-0.5" title={copy.productsTitle}>
                      {counts.published === 0 ? (
                        <span className="text-muted-foreground">—</span>
                      ) : (
                        <span>{counts.published.toLocaleString("en-US")}</span>
                      )}
                      {counts.published > 0 && counts.direct > 0 && counts.direct !== counts.published ? (
                        <span className="text-caption-2-regular text-muted-foreground">{copy.directCount(counts.direct)}</span>
                      ) : null}
                    </div>
                  </td>
                  <td className={cn(pad, adminSurface.tableColHideLg, "min-w-0 align-middle")}>
                    <ChildrenPreview row={row} />
                  </td>
                  <td className={cn(pad, adminSurface.tableColActions, "align-middle")} data-skip-row-expand>
                    <div className="flex w-full justify-end pe-2.5">
                      {selectMode ? null : (
                        <CategoryRowMenu
                          storefrontUrl={`${storefrontBase}/shop/${encodeURIComponent(category.handle)}`}
                          onEdit={() => router.push(href)}
                          onDelete={() => onDelete(row)}
                        />
                      )}
                    </div>
                  </td>
                </tr>
              )
            })}
          </ListTableBody>
        </Table>
      </ListTableSelectShell>
    </div>
  )
}
