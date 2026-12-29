import { navigate } from "astro:transitions/client"
import { Search, X } from "lucide-react"
import { useEffect, useRef, useState } from "react"
import { listProducts } from "@/lib/api"
import { formatPrice, priceOf } from "@/lib/money"
import type { Product } from "@/lib/types"

/**
 * Search that drops in from the top instead of sending the visitor to its own
 * page. Results update as they type; the full list still lives at /search.
 */
export function SearchPanel() {
 const [open, setOpen] = useState(false)
 const [active, setActive] = useState(false)
 const [term, setTerm] = useState("")
 const [results, setResults] = useState<Product[] | null>(null)
 const [cursor, setCursor] = useState(0)
 const field = useRef<HTMLInputElement>(null)

 useEffect(() => {
 if (!open) {
 setActive(false)
 return
 }
 const frame = requestAnimationFrame(() => setActive(true))
 field.current?.focus()
 return () => cancelAnimationFrame(frame)
 }, [open])

 useEffect(() => {
 const query = term.trim()
 if (query.length === 0) {
 setResults(null)
 return
 }
 let stale = false
 const timer = window.setTimeout(() => {
 void listProducts({ search: query, limit: 6 }).then((page) => {
 if (!stale) setResults(page?.items ?? [])
 })
 }, 180)
 return () => {
 stale = true
 window.clearTimeout(timer)
 }
 }, [term])

 useEffect(() => setCursor(0), [results])

 useEffect(() => {
 function onKey(event: KeyboardEvent) {
 if (event.key === "Escape") setOpen(false)
 if ((event.metaKey || event.ctrlKey) && event.key === "k") {
 event.preventDefault()
 setOpen(true)
 }
 }
 window.addEventListener("keydown", onKey)
 return () => window.removeEventListener("keydown", onKey)
 }, [])

 function go(href: string) {
 setOpen(false)
 void navigate(href)
 }

 function onKeyDown(event: React.KeyboardEvent<HTMLInputElement>) {
 const items = results ?? []
 if (event.key === "ArrowDown") {
 event.preventDefault()
 setCursor((value) => Math.min(items.length - 1, value + 1))
 } else if (event.key === "ArrowUp") {
 event.preventDefault()
 setCursor((value) => Math.max(0, value - 1))
 } else if (event.key === "Enter") {
 event.preventDefault()
 const chosen = items[cursor]
 go(chosen ? `/product/${chosen.handle}` : `/search?q=${encodeURIComponent(term.trim())}`)
 }
 }

 const query = term.trim()

 return (
 <>
 <button type="button" aria-label="Search" onClick={() => setOpen(true)} className="rounded-full p-2 transition-colors hover:bg-black/5">
 <Search className="h-[21px] w-[21px]" strokeWidth={1.7} aria-hidden="true" />
 </button>

 {open && (
 <div className="fixed inset-0 z-40">
 <button
 type="button"
 aria-label="Close search"
 onClick={() => setOpen(false)}
 className={`absolute inset-0 bg-black/40 transition-opacity duration-300 ${active ? "opacity-100" : "opacity-0"}`}
 />
 <div className={`absolute inset-x-0 top-0 bg-white transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${active ? "translate-y-0" : "-translate-y-full"}`}>
 <div className="mx-auto w-full max-w-2xl px-6 py-6">
 <div className="flex items-center gap-3 border-b border-[#f0f0f0] pb-3">
 <Search className="h-5 w-5 shrink-0 text-[#a3a3a3]" strokeWidth={1.7} aria-hidden="true" />
 <input
 ref={field}
 value={term}
 onChange={(event) => setTerm(event.target.value)}
 onKeyDown={onKeyDown}
 placeholder="Search products"
 aria-label="Search products"
 className="w-full bg-transparent text-lg outline-none placeholder:text-[#a3a3a3]"
 />
 <button type="button" aria-label="Close" onClick={() => setOpen(false)} className="rounded-full p-2 text-[#737373] hover:bg-[#fafafa] hover:text-[#0a0a0a]">
 <X className="h-5 w-5" />
 </button>
 </div>

 {results && results.length > 0 && (
 <ul className="mt-2">
 {results.map((product, index) => {
 const price = priceOf(product)
 return (
 <li key={product.id}>
 <a
 href={`/product/${product.handle}`}
 onClick={(event) => {
 event.preventDefault()
 go(`/product/${product.handle}`)
 }}
 onMouseEnter={() => setCursor(index)}
 className={`flex items-center gap-3 rounded-lg px-2 py-2 ${index === cursor ? "bg-[#fafafa]" : ""}`}
 >
 <span className="h-12 w-10 shrink-0 overflow-hidden rounded-md bg-[#fafafa]">
 {product.thumbnail && <img src={product.thumbnail} alt="" className="h-full w-full object-cover" />}
 </span>
 <span className="min-w-0 flex-1 truncate text-sm">{product.title}</span>
 {price !== null && <span className="text-sm tabular-nums text-[#737373]">{formatPrice(price)}</span>}
 </a>
 </li>
 )
 })}
 </ul>
 )}

 {results && results.length === 0 && (
 <p className="px-2 py-6 text-sm text-[#737373]">Nothing matches “{query}”.</p>
 )}

 {results && results.length > 0 && (
 <a
 href={`/search?q=${encodeURIComponent(query)}`}
 onClick={(event) => {
 event.preventDefault()
 go(`/search?q=${encodeURIComponent(query)}`)
 }}
 className="mt-1 block px-2 py-2 text-center text-xs font-medium uppercase tracking-wide text-[#737373] hover:text-[#0a0a0a]"
 >
 See all results
 </a>
 )}
 </div>
 </div>
 </div>
 )}
 </>
 )
}
