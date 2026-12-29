import { ProductEditor } from "@/features/catalog/products/product-page"

export const dynamic = "force-dynamic"

export default function NewProductPage() {
  return (
    <div className="flex flex-1 flex-col gap-6">
      <ProductEditor />
    </div>
  )
}
