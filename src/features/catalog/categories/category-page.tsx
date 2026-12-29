import { notFound } from "next/navigation"
import { requirePermission } from "@/server/auth/permissions"
import { categoryReads } from "@/server/db/catalog/catalog-categories"
import { CategoryForm } from "@/components/admin/catalog/categories/category-form"

/** Create/edit screens for one category — same loader shape as the product editor. */
export async function CategoryEditor({ categoryId, parentId }: { categoryId?: string; parentId?: string }) {
  await requirePermission("categories")
  const tree = await categoryReads.tree()
  const roots = tree.filter((row) => !row.parentId)

  if (!categoryId) {
    return (
      <CategoryForm
        mode="create"
        initial={{
          id: "",
          name: "",
          handle: "",
          description: null,
          parentId: parentId && roots.some((root) => root.id === parentId) ? parentId : null,
          isActive: true,
        }}
        parents={roots.map((root) => ({ id: root.id, name: root.name }))}
        subcategories={[]}
        products={[]}
      />
    )
  }

  const detail = await categoryReads.detail(categoryId)
  if (!detail) notFound()
  const { category, children, products } = detail
  return (
    <CategoryForm
      mode="edit"
      categoryId={categoryId}
      initial={{
        id: category.id,
        name: category.name,
        handle: category.handle,
        description: category.description,
        parentId: category.parentId,
        isActive: category.isActive,
      }}
      parents={roots.filter((root) => root.id !== categoryId).map((root) => ({ id: root.id, name: root.name }))}
      subcategories={children}
      products={products}
    />
  )
}
