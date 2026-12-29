import { campaignStatuses, parseCatalogFilters } from "@/features/catalog/filters"
import { CampaignsList } from "@/components/admin/catalog/lists"
import { renderCatalogPage } from "@/components/admin/catalog/list-page"
import { loadCampaigns } from "@/features/catalog/queries"

export const dynamic = "force-dynamic"

type PageProps = { searchParams: Promise<Record<string, string | string[] | undefined>> }

export default function CampaignsPage({ searchParams }: PageProps) {
  return searchParams.then((raw) =>
    renderCatalogPage(raw, campaignStatuses, loadCampaigns, CampaignsList, parseCatalogFilters),
  )
}
