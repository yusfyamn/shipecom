import { parseCatalogFilters } from "@/features/catalog/filters"
import { AbandonedCartsList } from "@/components/admin/catalog/carts/list/list"
import { renderCatalogPage } from "@/components/admin/catalog/list-page"
import { loadAbandonedCarts } from "@/features/catalog/queries"

export const dynamic = "force-dynamic"

const kinds = ["registered", "guest", "anonymous"] as const

type PageProps = { searchParams: Promise<Record<string, string | string[] | undefined>> }

export default function AbandonedCartsPage({ searchParams }: PageProps) {
  return searchParams.then((raw) =>
    renderCatalogPage(raw, kinds, loadAbandonedCarts, AbandonedCartsList, parseCatalogFilters),
  )
}
