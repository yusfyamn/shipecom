import { parseCatalogFilters } from "@/features/catalog/filters"
import { CollectionsList } from "@/components/admin/catalog/collections/list/list"
import { renderCatalogPage } from "@/components/admin/catalog/list-page"
import { loadCollections } from "@/features/catalog/queries"

export const dynamic = "force-dynamic"

const statuses = ["active", "inactive"] as const

type PageProps = { searchParams: Promise<Record<string, string | string[] | undefined>> }

export default function CollectionsPage({ searchParams }: PageProps) {
 return searchParams.then((raw) =>
 renderCatalogPage(raw, statuses, loadCollections, CollectionsList, parseCatalogFilters),
 )
}
