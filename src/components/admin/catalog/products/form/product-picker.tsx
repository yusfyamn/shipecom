"use client"

import { useState } from "react"
import { Input } from "@/components/ui/input"
import { adminSurface } from "@/lib/admin/ui/surface-classes"
import type { ProductSearchHit } from "@/server/db/catalog/catalog-store"
import { searchProductsAction } from "@/features/catalog/products/product-actions"
import { catalogCopy } from "@/features/catalog/copy"

const copy = catalogCopy.products.variants

/** Modal that searches products and returns the one the user picks. */
export function ProductPicker({
 open,
 title,
 excludeId,
 excludeHandles,
 excludeIds,
 onPick,
 onClose,
}: {
 open: boolean
 title: string
 excludeId?: string
 excludeHandles: string[]
 /** Id-based exclusion for callers that do not know the product handle. */
 excludeIds?: string[]
 onPick: (product: ProductSearchHit) => void
 onClose: () => void
}) {
 const [query, setQuery] = useState("")
 const [results, setResults] = useState<ProductSearchHit[]>([])
 const [searching, setSearching] = useState(false)

 if (!open) return null

 async function search(value: string) {
 setQuery(value)
 if (!value.trim()) {
 setResults([])
 return
 }
 setSearching(true)
 const hits = await searchProductsAction(value, excludeId)
 const blockedHandles = new Set(excludeHandles)
 const blockedIds = new Set(excludeIds ?? [])
 setResults(hits.filter((hit) => !blockedHandles.has(hit.handle) && !blockedIds.has(hit.id)))
 setSearching(false)
 }

 return (
 <div className="fixed inset-0 z-[400] flex items-start justify-center bg-black/30 px-4 pt-24" onClick={onClose}>
 <div
 role="dialog"
 aria-modal="true"
 aria-label={title}
 className="admin-card w-full max-w-md p-4"
 onClick={(event) => event.stopPropagation()}
 >
 <h3 className="mb-3 text-body-semibold text-foreground">{title}</h3>
 <Input
 autoFocus
 value={query}
 placeholder={copy.search}
 onChange={(event) => void search(event.target.value)}
 />
 <div className="mt-3 flex max-h-72 flex-col overflow-y-auto">
 {searching ? (
 <p className="py-8 text-center text-caption-1-regular text-muted-foreground">…</p>
 ) : results.length > 0 ? (
 results.map((product) => (
 <button
 key={product.id}
 type="button"
 className="flex items-center gap-3 rounded-lg px-2 py-2 text-left hover:bg-accent"
 onClick={() => {
 onPick(product)
 setQuery("")
 setResults([])
 }}
 >
 <span className="flex h-10 aspect-[3/4] w-auto shrink-0 items-center justify-center overflow-hidden rounded-md bg-muted">
 {product.thumbnailUrl ? (
 // eslint-disable-next-line @next/next/no-img-element
 <img src={product.thumbnailUrl} alt="" className="size-full object-cover" />
 ) : null}
 </span>
 <span className="min-w-0 flex-1">
 <span className="block truncate text-body-medium text-foreground">{product.title}</span>
 {product.sku ? (
 <span className="block truncate text-caption-1-regular text-muted-foreground">{product.sku}</span>
 ) : null}
 </span>
 </button>
 ))
 ) : (
 <p className="py-8 text-center text-caption-1-regular text-muted-foreground">
 {query.trim() ? `${copy.noResults} “${query.trim()}”` : copy.prompt}
 </p>
 )}
 </div>
 <div className="mt-3 flex justify-end">
 <button type="button" className={adminSurface.outlineBtnSm} onClick={onClose}>
 {catalogCopy.products.cancel}
 </button>
 </div>
 </div>
 </div>
 )
}
