import { CollectionEditor } from "@/features/catalog/collections/collection-page"

export const dynamic = "force-dynamic"

type PageProps = { params: Promise<{ id: string }> }

export default async function EditCollectionPage({ params }: PageProps) {
 const { id } = await params
 return (
 <div className="flex flex-1 flex-col gap-6">
 <CollectionEditor collectionId={id} />
 </div>
 )
}
