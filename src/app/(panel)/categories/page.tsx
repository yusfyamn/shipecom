import { requirePermission } from "@/server/auth/permissions"
import { categoryReads } from "@/server/db/catalog/catalog-categories"
import { CategoriesList } from "@/components/admin/catalog/categories/list/list"

export const dynamic = "force-dynamic"

function storefrontBase(): string {
  return process.env.STOREFRONT_URL?.trim().replace(/\/$/, "") || "http://127.0.0.1:4322"
}

export default async function CategoriesPage() {
  await requirePermission("categories")
  const nodes = await categoryReads.tree()
  return (
    <div className="flex flex-1 flex-col gap-6">
      <CategoriesList initialNodes={nodes} storefrontBase={storefrontBase()} />
    </div>
  )
}
