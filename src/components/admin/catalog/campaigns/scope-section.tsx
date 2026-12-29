"use client"

import { Plus, Tag, Trash2 } from "@/lib/admin/icons"
import { AdminIcon } from "@/components/admin/shared/admin-icon"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { ChoiceCards } from "@/components/admin/catalog/campaigns/form/choice-cards"
import { catalogCopy } from "@/features/catalog/copy"
import { FormField, FormSection } from "../products/form/section"
import type { ScopeProduct } from "./campaign-form"

const copy = catalogCopy.campaigns

/** What the discount covers: the whole order, chosen products, or one collection. */
export function CampaignScopeSection({
 scope,
 scopeId,
 products,
 collections,
 onScope,
 onScopeId,
 onAddProduct,
 onRemoveProduct,
}: {
 scope: "order" | "products" | "collection"
 scopeId: string
 products: ScopeProduct[]
 collections: { id: string; title: string }[]
 onScope: (scope: "order" | "products" | "collection") => void
 onScopeId: (scopeId: string) => void
 onAddProduct: () => void
 onRemoveProduct: (id: string) => void
}) {
 return (
 <FormSection title={copy.scopeLabel}>
      <ChoiceCards
        name="campaign-scope"
        label={copy.scopeLabel}
        value={scope}
        columns={3}
        onChange={(next) => onScope(next as typeof scope)}
        choices={[
          { value: "order", label: copy.scopeOrder, hint: copy.scopeOrderHint },
          { value: "products", label: copy.scopeProducts, hint: copy.scopeProductsCardHint },
          { value: "collection", label: copy.scopeCollection, hint: copy.scopeCollectionCardHint },
        ]}
      />
 {scope === "collection" ? (
 <FormField label={copy.scopeCollection} hint={copy.scopeCollectionHint}>
 <Select value={scopeId} onValueChange={(value) => onScopeId(value ?? "")}>
 <SelectTrigger className="w-full">
 <SelectValue placeholder={copy.scopeChoose}>
 {collections.find((item) => item.id === scopeId)?.title ?? copy.scopeChoose}
 </SelectValue>
 </SelectTrigger>
 <SelectContent>
 {collections.map((item) => (
 <SelectItem key={item.id} value={item.id}>
 {item.title}
 </SelectItem>
 ))}
 </SelectContent>
 </Select>
 </FormField>
 ) : null}
 {scope === "products" ? (
 <div className="flex flex-col gap-2">
 <div className="flex items-center justify-between">
 <p className="text-caption-2-regular text-muted-foreground">{copy.scopeProductsHint}</p>
 <button
 type="button"
 className="inline-flex h-8 items-center gap-1 rounded-md bg-secondary px-3 text-caption-1-medium text-secondary-foreground transition-colors hover:bg-secondary/80"
 onClick={onAddProduct}
 >
 <AdminIcon icon={Plus} size="xs" />
 {copy.productsAdd}
 </button>
 </div>
 {products.length === 0 ? (
 <p className="text-body-regular text-muted-foreground">{copy.productsEmpty}</p>
 ) : (
 <ul className="space-y-1">
 {products.map((product) => (
 <li key={product.id} className="flex items-center gap-3 rounded-lg px-3 py-2 transition-colors hover:bg-muted">
 <AdminIcon icon={Tag} size="xs" className="shrink-0 text-muted-foreground" />
 <span className="min-w-0 flex-1 truncate text-caption-1-medium">{product.title}</span>
 <button
 type="button"
 aria-label={copy.productsRemove}
 className="flex size-7 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
 onClick={() => onRemoveProduct(product.id)}
 >
 <AdminIcon icon={Trash2} size="sm" />
 </button>
 </li>
 ))}
 </ul>
 )}
 </div>
 ) : null}
 </FormSection>
 )
}
