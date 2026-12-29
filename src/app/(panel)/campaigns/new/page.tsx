import { CampaignEditor } from "@/features/catalog/campaigns/campaign-page"

export const dynamic = "force-dynamic"

export default function NewCampaignPage() {
 return (
 <div className="flex flex-1 flex-col gap-6">
 <CampaignEditor />
 </div>
 )
}
