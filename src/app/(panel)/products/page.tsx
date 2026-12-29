import { parseCatalogFilters, productStatuses } from "@/features/catalog/filters"
import { ProductsList } from "@/components/admin/catalog/products/list/list"
import { renderCatalogPage } from "@/components/admin/catalog/list-page"
import { loadProducts } from "@/features/catalog/queries"

export const dynamic = "force-dynamic"

type PageProps = { searchParams: Promise<Record<string, string | string[] | undefined>> }

export default function ProductsPage({ searchParams }: PageProps) {
  return searchParams.then((raw) =>
    renderCatalogPage(raw, productStatuses, loadProducts, ProductsList, parseCatalogFilters),
  )
}
