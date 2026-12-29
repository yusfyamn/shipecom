import { CategoryEditor } from "@/features/catalog/categories/category-page"

export const dynamic = "force-dynamic"

type PageProps = { searchParams: Promise<Record<string, string | string[] | undefined>> }

export default async function CreateCategoryPage({ searchParams }: PageProps) {
  const raw = await searchParams
  const parent = Array.isArray(raw.parent) ? raw.parent[0] : raw.parent
  return (
    <div className="flex flex-1 flex-col gap-6">
      <CategoryEditor parentId={parent} />
    </div>
  )
}
