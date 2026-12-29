import { catalogCopy } from "@/features/catalog/copy"
import type { CampaignState } from "@/server/db/catalog/catalog-campaign-state"

export type { CampaignState }

export function campaignStateLabel(state: CampaignState): string {
 return catalogCopy.status[state]
}
