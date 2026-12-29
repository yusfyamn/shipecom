import { useState } from "react"
import { formatPrice, priceOf } from "@/lib/money"
import type { Product } from "@/lib/types"

/**
 * The products an admin paired with this one. One shows at a time; the arrows
 * step through the rest.
 */
export function GoesWith({ products }: { products: Product[] }) {
 const [page, setPage] = useState(0)
 if (products.length === 0) return null

 const item = products[Math.min(page, products.length - 1)]
 const price = priceOf(item)
 const compareAt = item.variants[0]?.compare_at_price ?? null

 return (
 <div className="mt-6">
 <div className="mb-3 flex items-center justify-between">
 <p className="flex items-center gap-2 text-sm font-medium text-[#262626]">
 <svg viewBox="0 0 24 24" className="h-4 w-4 text-[#737373]" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
 <path d="M12 2 2 7l10 5 10-5-10-5Z" />
 <path d="m2 17 10 5 10-5" />
 <path d="m2 12 10 5 10-5" />
 </svg>
 Goes with
 </p>
 {products.length > 1 && (
 <div className="flex gap-1">
 <button
 type="button"
 aria-label="Previous"
 disabled={page === 0}
 onClick={() => setPage((value) => Math.max(0, value - 1))}
 className="flex h-7 w-7 items-center justify-center rounded-full border border-[#f0f0f0] bg-white text-[#737373] transition-colors hover:border-[#d4d4d4] disabled:opacity-30"
 >
 ‹
 </button>
 <button
 type="button"
 aria-label="Next"
 disabled={page >= products.length - 1}
 onClick={() => setPage((value) => Math.min(products.length - 1, value + 1))}
 className="flex h-7 w-7 items-center justify-center rounded-full border border-[#f0f0f0] bg-white text-[#737373] transition-colors hover:border-[#d4d4d4] disabled:opacity-30"
 >
 ›
 </button>
 </div>
 )}
 </div>

 <a href={`/product/${item.handle}`} className="flex items-center gap-3 rounded-lg border border-[#f0f0f0] bg-white p-3 transition-colors hover:border-[#e5e5e5]">
 <div className="h-20 w-16 shrink-0 overflow-hidden rounded-md bg-[#fafafa] sm:h-24 sm:w-20">
 {item.thumbnail && <img src={item.thumbnail} alt={item.title} className="h-full w-full object-cover" loading="lazy" />}
 </div>
 <div className="min-w-0">
 {item.categories[0] && <p className="text-xs text-[#a3a3a3]">{item.categories[0].name}</p>}
 <p className="mt-0.5 truncate text-sm font-medium text-[#0a0a0a]">{item.title}</p>
 {price !== null && (
 <p className="mt-1.5 text-sm tabular-nums">
 {compareAt !== null && compareAt > price && (
 <span className="mr-1.5 text-xs text-[#a3a3a3] line-through">{formatPrice(compareAt)}</span>
 )}
 {formatPrice(price)}
 </p>
 )}
 </div>
 </a>
 </div>
 )
}
