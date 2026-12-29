import { CollectionEditor } from "@/features/catalog/collections/collection-page"

export const dynamic = "force-dynamic"

export default function CreateCollectionPage() {
 return (
 <div className="flex flex-1 flex-col gap-6">
 <CollectionEditor />
 </div>
 )
}
