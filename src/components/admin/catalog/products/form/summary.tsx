import { FormSection } from "./section"
import type { ReactNode } from "react"
import { Package } from "lucide-react"
import { StatusBadge } from "@/components/admin/catalog/status-badge"
import { minorFactor } from "@/config/currency"
import { getAdminCurrencyCode } from "@/config/store"
import { catalogCopy } from "@/features/catalog/copy"
import type { ProductFormValues } from "@/features/catalog/products/product-form-model"
import { formatPrice } from "@/lib/utils"
import type { CategoryOption, CollectionOption } from "./steps"

const copy = catalogCopy.products

function moneyLabel(value: string) {
 const amount = Number(value)
 if (!value.trim() || !Number.isFinite(amount)) return null
 return formatPrice(Math.round(amount * minorFactor(getAdminCurrencyCode())))
}

export function ProductSummary({
 values,
 collections,
 categories,
 actions,
}: {
 values: ProductFormValues
 collections: CollectionOption[]
 categories: CategoryOption[]
 actions: ReactNode
}) {
 const cover = values.imageUrls[0]
 const collection = collections.find((item) => item.id === values.collectionId)
 const category = categories.find((item) => item.id === values.categoryId)
 const variantStock = values.productVariants.reduce((sum, variant) => sum + (Number(variant.stock) || 0), 0)
 const stock = values.productVariants.length > 0 ? String(variantStock) : values.stock || "0"
 const price = moneyLabel(values.price) ?? copy.none
 const compareAt = moneyLabel(values.compareAt)
 const rows = [
 { label: copy.fields.price, value: price },
 ...(compareAt ? [{ label: copy.fields.compareAt, value: compareAt }] : []),
 { label: copy.fields.stock, value: stock },
 ...(values.sku.trim() ? [{ label: copy.fields.sku, value: values.sku.trim() }] : []),
 ...(values.brand.trim() ? [{ label: copy.fields.brand, value: values.brand.trim() }] : []),
 { label: copy.fields.category, value: category?.name ?? copy.none },
 { label: copy.fields.collection, value: collection?.title ?? copy.none },
 { label: copy.sections.images, value: String(values.imageUrls.length + (values.videoUrl ? 1 : 0)) },
 { label: copy.sections.variants, value: values.productVariants.length > 0 ? String(values.productVariants.length) : copy.none },
 { label: copy.sections.related, value: values.relatedProductIds.length > 0 ? String(values.relatedProductIds.length) : copy.none },
 ]

 return (
 <aside className="min-w-0 xl:sticky xl:top-4">
 <FormSection title={copy.sections.summary} icon={Package}>
 <div className="flex items-center gap-3">
 {cover ? (
 // eslint-disable-next-line @next/next/no-img-element
 <img src={cover} alt="" className="h-16 aspect-[3/4] w-auto shrink-0 rounded-lg border border-border object-cover" />
 ) : (
 <span className="flex h-16 aspect-[3/4] w-auto shrink-0 items-center justify-center rounded-lg border border-border bg-muted">
 <Package className="size-4 text-muted-foreground" />
 </span>
 )}
 <div className="flex min-w-0 flex-col items-start gap-1">
 <p className="w-full truncate text-body-medium text-foreground">{values.title.trim() || copy.create}</p>
 {values.handle.trim() ? (
 <p className="w-full truncate font-mono text-caption-2-regular text-muted-foreground">/{values.handle.trim()}</p>
 ) : null}
 <StatusBadge status={values.status} />
 </div>
 </div>
 <dl className="flex flex-col divide-y divide-border/60 text-[13px]">
 {rows.map((row) => (
 <div key={row.label} className="flex items-center justify-between gap-3 py-2">
 <dt className="shrink-0 text-muted-foreground">{row.label}</dt>
 <dd className="min-w-0 truncate text-right tabular-nums text-foreground">{row.value}</dd>
 </div>
 ))}
 </dl>
 <div className="border-t border-border pt-4">{actions}</div>
 </FormSection>
 </aside>
 )
}
