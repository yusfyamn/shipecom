import { CategoryEditor } from "@/features/catalog/categories/category-page"

export const dynamic = "force-dynamic"

type PageProps = { params: Promise<{ id: string }> }

export default async function EditCategoryPage({ params }: PageProps) {
  const { id } = await params
  return (
    <div className="flex flex-1 flex-col gap-6">
      <CategoryEditor categoryId={id} />
    </div>
  )
}
