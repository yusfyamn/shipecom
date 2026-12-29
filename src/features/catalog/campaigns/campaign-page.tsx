import { notFound } from "next/navigation"
import { minorToMajor } from "@/config/currency"
import { requirePermission } from "@/server/auth/permissions"
import { campaignStore } from "@/server/db/catalog/catalog-campaigns"
import { getStoreCurrencyCode } from "@/server/db/store-settings"
import { catalogStore } from "@/server/db/catalog/catalog-store"
import { CampaignForm, type CampaignFormValues, type ScopeProduct } from "@/components/admin/catalog/campaigns/campaign-form"

function dayOf(value: string | null): string {
 return value ? value.slice(0, 10) : ""
}

function toForm(
 row: NonNullable<Awaited<ReturnType<typeof campaignStore.campaign>>>,
 currency: string,
): CampaignFormValues {
 const money = (value: number) => minorToMajor(value, currency)
 return {
 code: row.code,
 name: row.name ?? "",
 application: row.application === "automatic" ? "automatic" : "code",
    method:
      row.method === "fixed" || row.method === "amount_off" || row.method === "buy_x_get_y" ? row.method : "percent",
    value: row.method === "percent" || row.method === "buy_x_get_y" ? String(row.value) : money(row.value),
    buyQuantity: row.buyQuantity != null ? String(row.buyQuantity) : "",
    getQuantity: row.getQuantity != null ? String(row.getQuantity) : "",
 minSubtotal: row.minSubtotalMinor != null ? money(row.minSubtotalMinor) : "",
 requirement: row.requirementMinor != null ? money(row.requirementMinor) : "",
 usageLimit: row.usageLimit != null ? String(row.usageLimit) : "",
 scope: row.scope === "products" || row.scope === "collection" ? row.scope : "order",
 scopeId: row.scopeId ?? "",
 startsAt: dayOf(row.startsAt),
 endsAt: dayOf(row.endsAt),
 status: row.status === "disabled" ? "disabled" : "active",
 }
}

const EMPTY: CampaignFormValues = {
 code: "",
 name: "",
 application: "code",
  method: "percent",
  value: "",
  buyQuantity: "",
  getQuantity: "",
  minSubtotal: "",
  requirement: "",
  usageLimit: "",
 scope: "order",
 scopeId: "",
 startsAt: "",
 endsAt: "",
 status: "active",
}

/** Create/edit screens for one campaign — same loader shape as the collection editor. */
export async function CampaignEditor({ campaignId }: { campaignId?: string }) {
 await requirePermission("marketing")
 const collections = await catalogStore.collectionOptions()

 if (!campaignId) return <CampaignForm mode="create" initial={EMPTY} collections={collections} />

 const campaign = await campaignStore.campaign(campaignId)
 if (!campaign) notFound()
 const productIds = campaign.scope === "products" ? (campaign.scopeId?.split(",").filter(Boolean) ?? []) : []
 const hits = productIds.length ? await catalogStore.productsByIds(productIds) : []
 const products: ScopeProduct[] = hits.map((hit) => ({ id: hit.id, title: hit.title }))
 return (
 <CampaignForm
 mode="edit"
 campaignId={campaignId}
 initial={toForm(campaign, await getStoreCurrencyCode())}
 usageCount={campaign.usageCount}
 collections={collections}
 products={products}
 />
 )
}
