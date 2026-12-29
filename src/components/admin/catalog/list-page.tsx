import type { ReactNode } from "react"
import type { CatalogFilters } from "@/features/catalog/filters"

type Loader<TRow, TSummary, TExtra> = (
 filters: CatalogFilters,
) => Promise<{ rows: TRow[]; total: number; summary?: TSummary; categoryOptions?: TExtra }>

type ListComponent<TRow, TSummary, TExtra> = (props: {
 initialFilters: CatalogFilters
 initialRows: TRow[]
 initialTotal: number
 initialSummary?: TSummary
 initialCategories?: TExtra
}) => ReactNode

/**
 * Every catalog page does the same three things: read the URL, load one SQL
 * page, render the shared list. The module only chooses the filter values,
 * the loader, and the list component.
 */
export async function renderCatalogPage<TRow, TSummary = undefined, TExtra = undefined>(
 raw: Record<string, string | string[] | undefined>,
 statuses: readonly string[],
 load: Loader<TRow, TSummary, TExtra>,
 List: ListComponent<TRow, TSummary, TExtra>,
 parse: (raw: Record<string, string | undefined>, statuses: readonly string[]) => CatalogFilters,
) {
  const flat: Record<string, string | undefined> = {}
  for (const [key, value] of Object.entries(raw)) flat[key] = Array.isArray(value) ? value[0] : value
 const initialFilters = parse(flat, statuses)
 const { rows, total, summary, categoryOptions } = await load(initialFilters)
 return (
 <div className="flex flex-1 flex-col gap-6">
 <List
 initialFilters={initialFilters}
 initialRows={rows}
 initialTotal={total}
 initialSummary={summary}
 initialCategories={categoryOptions}
 />
 </div>
 )
}
