import { variantOptions } from "@/server/db/catalog/variant-options"
import { notFound } from "next/navigation"
import { requirePermission } from "@/server/auth/permissions"
import { catalogStore, type ProductSearchHit } from "@/server/db/catalog/catalog-store"
import { getStoreCurrencyCode } from "@/server/db/store-settings"
import { storageConfigured } from "@/server/services/storage"
import { ProductForm } from "@/components/admin/catalog/products/product-form"
import {
 emptyProductForm,
 metadataFromRow,
 minorToMajor,
 type ProductFormValues,
} from "@/features/catalog/products/product-form-model"

export async function ProductEditor({ productId }: { productId?: string }) {
 await requirePermission("products")
 const [categories, collections] = await Promise.all([
 catalogStore.categoryOptions(),
 catalogStore.collectionOptions(),
 ])

 let initial: ProductFormValues = emptyProductForm
 let relatedProducts: ProductSearchHit[] = []
 if (productId) {
    const product = await catalogStore.product(productId)
    if (!product || product.archivedAt) notFound()
    const versions = await catalogStore.productVariants(productId)
 const meta = metadataFromRow(product.metadata)
 const [collectionId, currency] = await Promise.all([
 catalogStore.productCollectionId(productId),
 getStoreCurrencyCode(),
 ])
 const optionNames = [...new Set(versions.flatMap(v => variantOptions(product.metadata, v).map(o => o.title)))]
 const money = (value: number) => minorToMajor(value, currency)
 initial = {
 ...emptyProductForm,
 title: product.title,
 handle: product.handle,
 status: product.status === "published" ? "published" : "draft",
 description: product.description,
 shortDescription: product.shortDescription,
 brand: product.brand,
 sku: product.sku ?? "",
 barcode: product.barcode ?? "",
 price: money(product.priceAmountMinor),
 compareAt: product.compareAtAmountMinor == null ? "" : money(product.compareAtAmountMinor),
 stock: String(product.stockQuantity),
 categoryId: product.categoryId ?? "",
 collectionId: collectionId ?? "",
 imageUrls: meta.galleryUrls,
 videoUrl: meta.videoUrl,
 shippingNotes: meta.shippingNotes,
 deliveryNotes: meta.deliveryNotes,
 careNotes: meta.careNotes,
 width: meta.dimensions.width,
 height: meta.dimensions.height,
 depth: meta.dimensions.depth,
 weight: meta.dimensions.weight,
 material: meta.dimensions.material,
 seoTitle: meta.seo.title,
 seoDescription: meta.seo.description,
 seoKeywords: meta.seo.keywords,
      optionLabels: meta.optionLabels,
      variants: meta.variants,
      productVariants: versions.map((variant) => ({
        id: variant.id,
        options: optionNames.map(title => ({
          title, value: variantOptions(product.metadata, variant).find(o => o.title === title)?.value ?? "",
        })),
        price: money(variant.priceAmountMinor),
        stock: String(variant.stockQuantity),
      })),
      relatedProductIds: meta.relatedProductIds,
 }
 relatedProducts = await catalogStore.productsByIds(meta.relatedProductIds)
 }

 return (
 <ProductForm
 mode={productId ? "edit" : "create"}
 productId={productId}
 initial={initial}
 categories={categories}
 collections={collections}
 relatedProducts={relatedProducts}
 uploadsOn={storageConfigured()}
 />
 )
}
