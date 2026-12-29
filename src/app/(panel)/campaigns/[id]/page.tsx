import { CampaignEditor } from "@/features/catalog/campaigns/campaign-page"

export const dynamic = "force-dynamic"

type PageProps = { params: Promise<{ id: string }> }

export default async function EditCampaignPage({ params }: PageProps) {
 const { id } = await params
 return (
 <div className="flex flex-1 flex-col gap-6">
 <CampaignEditor campaignId={id} />
 </div>
 )
}
