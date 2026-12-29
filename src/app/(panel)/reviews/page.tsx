import { parseCatalogFilters, reviewStatuses } from "@/features/catalog/filters"
import { ReviewsList } from "@/components/admin/catalog/lists"
import { renderCatalogPage } from "@/components/admin/catalog/list-page"
import { loadReviews } from "@/features/catalog/queries"

export const dynamic = "force-dynamic"

type PageProps = { searchParams: Promise<Record<string, string | string[] | undefined>> }

export default function ReviewsPage({ searchParams }: PageProps) {
  return searchParams.then((raw) =>
    renderCatalogPage(raw, reviewStatuses, loadReviews, ReviewsList, parseCatalogFilters),
  )
}
