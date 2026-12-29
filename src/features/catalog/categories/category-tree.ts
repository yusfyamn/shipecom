/**
 * Pure helpers for the category tree page: flattening, subtree counts,
 * filtering, and CSV transfer. No React, no I/O — the list and the
 * server actions both build on these.
 */

export type CategoryNode = {
  id: string
  name: string
  handle: string
  description: string | null
  parentId: string | null
  isActive: boolean
  publishedCount: number
  draftCount: number
}

export type CategoryTableRow = {
  category: CategoryNode
  depth: number
  parentHandle: string | null
  children: CategoryNode[]
}

/** Parents first (input order kept), each child right under its parent. */
export function flattenCategories(nodes: CategoryNode[]): CategoryTableRow[] {
  const byParent = new Map<string | null, CategoryNode[]>()
  for (const node of nodes) {
    const key = node.parentId && nodes.some((entry) => entry.id === node.parentId) ? node.parentId : null
    const list = byParent.get(key) ?? []
    list.push(node)
    byParent.set(key, list)
  }
  const rows: CategoryTableRow[] = []
  const walk = (parentId: string | null, depth: number, parentHandle: string | null) => {
    for (const node of byParent.get(parentId) ?? []) {
      rows.push({ category: node, depth, parentHandle, children: byParent.get(node.id) ?? [] })
      walk(node.id, depth + 1, node.handle)
    }
  }
  walk(null, 0, null)
  return rows
}

/** Published products in a category plus every descendant — what the storefront can show. */
export function subtreeCounts(rows: CategoryTableRow[]): Map<string, { published: number; direct: number }> {
  const counts = new Map<string, { published: number; direct: number }>()
  for (const row of rows) counts.set(row.category.id, { published: 0, direct: row.category.publishedCount })
  for (let i = rows.length - 1; i >= 0; i--) {
    const row = rows[i]!
    const own = counts.get(row.category.id)!
    own.published += row.category.publishedCount
    if (row.category.parentId) {
      const parent = counts.get(row.category.parentId)
      if (parent) parent.published += own.published
    }
  }
  return counts
}

/** Visible on the storefront: switched on and something published underneath. */
export function visibleOnStore(row: CategoryTableRow, subtreePublished: number): boolean {
  return row.category.isActive && subtreePublished > 0
}

export type CategoryFilters = {
  q: string
  status: "all" | "active" | "passive"
  products: "all" | "with" | "without"
  level: "all" | "roots" | "children"
}

export const DEFAULT_CATEGORY_FILTERS: CategoryFilters = { q: "", status: "all", products: "all", level: "all" }

export function filterCategoryRows(
  rows: CategoryTableRow[],
  filters: CategoryFilters,
  subtree: Map<string, { published: number; direct: number }>,
): CategoryTableRow[] {
  const q = filters.q.trim().toLowerCase()
  return rows.filter((row) => {
    const { category } = row
    if (q && !category.name.toLowerCase().includes(q) && !category.handle.toLowerCase().includes(q)) return false
    if (filters.level === "roots" && row.depth !== 0) return false
    if (filters.level === "children" && row.depth === 0) return false
    const published = subtree.get(category.id)?.published ?? 0
    if (filters.status === "active" && !visibleOnStore(row, published)) return false
    if (filters.status === "passive" && visibleOnStore(row, published)) return false
    if (filters.products === "with" && published === 0) return false
    if (filters.products === "without" && published > 0) return false
    return true
  })
}

export function hasActiveCategoryFilters(filters: CategoryFilters): boolean {
  return filters.status !== "all" || filters.products !== "all" || filters.level !== "all"
}

const CSV_HEADER = ["name", "handle", "parent_handle", "is_active", "products"] as const

function csvCell(value: string | number): string {
  const text = String(value)
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text
}

export function categoriesToCsv(
  rows: CategoryTableRow[],
  subtree: Map<string, { published: number; direct: number }>,
): string {
  const lines = [CSV_HEADER.join(",")]
  for (const row of rows) {
    lines.push(
      [
        csvCell(row.category.name),
        csvCell(row.category.handle),
        csvCell(row.parentHandle ?? ""),
        csvCell(row.category.isActive ? "true" : "false"),
        csvCell(subtree.get(row.category.id)?.published ?? 0),
      ].join(","),
    )
  }
  return lines.join("\n")
}

export type CategoryImportRow = { name: string; handle: string; parentHandle: string | null }

/** Minimal CSV reader for the export format above (quoted cells supported). */
export function parseCategoriesCsv(text: string): CategoryImportRow[] {
  const rows: string[][] = []
  let cell = ""
  let row: string[] = []
  let quoted = false
  const push = () => {
    row.push(cell)
    cell = ""
  }
  for (let i = 0; i < text.length; i++) {
    const char = text[i]!
    if (quoted) {
      if (char === '"' && text[i + 1] === '"') {
        cell += '"'
        i++
      } else if (char === '"') quoted = false
      else cell += char
    } else if (char === '"') quoted = true
    else if (char === ",") push()
    else if (char === "\n" || char === "\r") {
      if (char === "\r" && text[i + 1] === "\n") i++
      push()
      rows.push(row)
      row = []
    } else cell += char
  }
  if (cell || row.length) {
    push()
    rows.push(row)
  }
  const [header, ...body] = rows.filter((entry) => entry.some((value) => value.trim()))
  if (!header) return []
  const index = (name: string) => header.findIndex((value) => value.trim().toLowerCase() === name)
  const nameAt = index("name")
  const handleAt = index("handle")
  const parentAt = index("parent_handle")
  if (nameAt < 0) return []
  return body
    .map((entry) => ({
      name: entry[nameAt]?.trim() ?? "",
      handle: handleAt >= 0 ? (entry[handleAt]?.trim() ?? "") : "",
      parentHandle: parentAt >= 0 ? entry[parentAt]?.trim() || null : null,
    }))
    .filter((entry) => entry.name)
}
