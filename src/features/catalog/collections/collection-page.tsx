import { notFound } from "next/navigation"
import { requirePermission } from "@/server/auth/permissions"
import { taxonomyStore } from "@/server/db/catalog/catalog-taxonomy"
import { CollectionForm } from "@/components/admin/catalog/collections/collection-form"

/** Create/edit screens for one collection — same loader shape as the category editor. */
export async function CollectionEditor({ collectionId }: { collectionId?: string }) {
 await requirePermission("collections")

 if (!collectionId) {
 return (
 <CollectionForm
 mode="create"
 initial={{ id: "", title: "", handle: "", isActive: true }}
 products={[]}
 />
 )
 }

 const collection = await taxonomyStore.collection(collectionId)
 if (!collection) notFound()
 const products = await taxonomyStore.collectionProducts(collectionId)
 return (
 <CollectionForm
 mode="edit"
 collectionId={collectionId}
 initial={{
 id: collection.id,
 title: collection.title,
 handle: collection.handle,
 isActive: collection.isActive,
 }}
 products={products}
 />
 )
}
