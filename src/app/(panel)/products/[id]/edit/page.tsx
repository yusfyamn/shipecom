import { ProductEditor } from "@/features/catalog/products/product-page"

export const dynamic = "force-dynamic"

type PageProps = { params: Promise<{ id: string }> }

export default async function EditProductPage({ params }: PageProps) {
  const { id } = await params
  return (
    <div className="flex flex-1 flex-col gap-6">
      <ProductEditor productId={id} />
    </div>
  )
}
