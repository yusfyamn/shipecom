import { useStore } from "@nanostores/react"
import { navigate } from "astro:transitions/client"
import { Lock, Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react"
import { useEffect, useState } from "react"
import { $count, $lines, $open, $subtotal, hydrate, removeLine, setQuantity } from "@/lib/cart"
import { formatPrice } from "@/lib/money"
import { useStoreSettings } from "@/lib/settings"
import type { CartLine } from "@/lib/types"

function Line({ line }: { line: CartLine }) {
 return (
 <li className="flex py-4">
 <a href={`/product/${line.handle}`} onClick={() => $open.set(false)} className="h-24 w-20 shrink-0 overflow-hidden rounded-md bg-[#fafafa]">
 {line.thumbnail && <img src={line.thumbnail} alt="" className="h-full w-full object-cover" />}
 </a>
 <div className="ms-4 flex min-w-0 flex-1 flex-col">
 <a href={`/product/${line.handle}`} onClick={() => $open.set(false)} className="line-clamp-2 text-sm font-medium leading-tight text-[#0a0a0a]">
 {line.title}
 </a>
 <p className="mt-1.5 text-sm font-medium tabular-nums">{formatPrice(line.unitPriceAmount * line.quantity)}</p>
 {line.variantTitle && <p className="mt-1 text-xs text-[#737373]">{line.variantTitle}</p>}
 <div className="mt-auto flex items-center justify-between pt-2">
 <div className="inline-flex items-center rounded-md border border-[#f0f0f0]">
 <button type="button" aria-label="Decrease quantity" onClick={() => setQuantity(line.variantId, line.quantity - 1)} className="flex h-8 w-8 items-center justify-center text-[#525252] hover:text-[#0a0a0a]">
 <Minus className="h-3 w-3" />
 </button>
 <span className="w-6 text-center text-xs font-medium tabular-nums">{line.quantity}</span>
 <button type="button" aria-label="Increase quantity" onClick={() => setQuantity(line.variantId, line.quantity + 1)} className="flex h-8 w-8 items-center justify-center text-[#525252] hover:text-[#0a0a0a]">
 <Plus className="h-3 w-3" />
 </button>
 </div>
 <button type="button" aria-label="Remove" onClick={() => removeLine(line.variantId)} className="p-2 text-[#737373] hover:text-[#0a0a0a]">
 <Trash2 className="h-4 w-4" strokeWidth={1.5} />
 </button>
 </div>
 </div>
 </li>
 )
}

/** Header badge and the slide-in cart. One island so both stay in sync. */
export function CartDrawer() {
 const store = useStoreSettings()
 const count = useStore($count)
 const open = useStore($open)
 const lines = useStore($lines)
 const subtotal = useStore($subtotal)
 const [shown, setShown] = useState(false)
 const [active, setActive] = useState(false)
 // The server never sees the cart, so the badge must wait for the saved one.
 const [ready, setReady] = useState(false)

 // Close first, then change the page, so the slide finishes before the swap.
 function leave(event: { preventDefault(): void }, href: string) {
 event.preventDefault()
 $open.set(false)
 window.setTimeout(() => void navigate(href), 300)
 }

 useEffect(() => {
 void hydrate().then(() => setReady(true))
 }, [])

 useEffect(() => {
 if (open) {
 setShown(true)
 return
 }
 setActive(false)
 }, [open])

 useEffect(() => {
 if (!shown || !open) return
 const frame = requestAnimationFrame(() => setActive(true))
 return () => cancelAnimationFrame(frame)
 }, [shown, open])

 useEffect(() => {
 if (open || !shown) return
 const timer = window.setTimeout(() => setShown(false), 300)
 return () => window.clearTimeout(timer)
 }, [open, shown])

 useEffect(() => {
 if (!open) return
 function onKey(event: KeyboardEvent) {
 if (event.key === "Escape") $open.set(false)
 }
 window.addEventListener("keydown", onKey)
 return () => window.removeEventListener("keydown", onKey)
 }, [open])

 return (
 <>
 <button type="button" onClick={() => $open.set(true)} aria-label="Cart" className="relative rounded-full p-2 transition-colors hover:bg-black/5">
 <ShoppingBag className="h-[21px] w-[21px]" strokeWidth={1.7} aria-hidden="true" />
 {ready && count > 0 && (
 <span className="absolute bottom-1 right-1 flex h-3.5 min-w-3.5 items-center justify-center rounded-full bg-ink px-0.5 text-[8px] font-bold leading-none text-white">
 {count}
 </span>
 )}
 </button>

 {shown && (
 <div className="fixed inset-0 z-40">
 <button
 type="button"
 aria-label="Close cart"
 onClick={() => $open.set(false)}
 className={`absolute inset-0 bg-black/40 transition-opacity duration-300 ${active ? "opacity-100" : "opacity-0"}`}
 />
 <aside
 role="dialog"
 aria-modal="true"
 aria-label="Cart"
 className={`absolute top-0 right-0 flex h-full w-full max-w-lg flex-col bg-white shadow-xl transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] ${
 active ? "translate-x-0" : "translate-x-full"
 }`}
 >
 <div className="flex h-full flex-col px-4 md:px-8">
 <header className="flex h-16 shrink-0 items-center justify-between border-b border-[#f0f0f0] md:h-20">
 <h2 className="flex items-baseline gap-2 text-2xl font-medium tracking-tight">
 Cart
 {count > 0 && <span className="text-sm font-normal text-[#737373]">({count})</span>}
 </h2>
 <button type="button" aria-label="Close" onClick={() => $open.set(false)} className="rounded-full p-2 text-[#737373] transition-colors hover:bg-[#fafafa] hover:text-[#0a0a0a]">
 <X className="h-5 w-5" />
 </button>
 </header>

 <div className="min-h-0 flex-1 overflow-y-auto py-4">
 {lines.length === 0 ? (
 <div className="flex flex-col items-center gap-3 py-16">
 <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#f5f5f5]">
 <ShoppingBag className="h-6 w-6 text-[#d4d4d4]" strokeWidth={1.5} />
 </div>
 <p className="text-sm text-[#737373]">Your cart is empty.</p>
 </div>
 ) : (
 <ul className="divide-y divide-[#f0f0f0]">
 {lines.map((line) => <Line key={line.variantId} line={line} />)}
 </ul>
 )}
 </div>

 {lines.length > 0 && (
 <footer className="shrink-0 border-t border-[#f0f0f0] py-6 pb-8">
 <div className="flex items-baseline justify-between text-base font-medium">
 <span>Subtotal</span>
 <span className="tabular-nums">{formatPrice(subtotal)}</span>
 </div>
 <p className="mt-0.5 text-xs text-[#737373]">
 {Math.max(0, store.shippingAmountMinor ?? 0) > 0
 ? `Shipping ${formatPrice(store.shippingAmountMinor)} at checkout`
 : store.policies.shippingDetail}
 </p>
 <div className="mt-5 flex gap-2.5">
 <a href="/cart" onClick={(event) => leave(event, "/cart")} className="flex h-11 flex-1 items-center justify-center rounded-full border border-[#0a0a0a] text-sm font-semibold uppercase tracking-wide">
 View cart
 </a>
 <a href="/checkout" onClick={(event) => leave(event, "/checkout")} className="flex h-11 flex-1 items-center justify-center gap-1.5 rounded-full bg-[#0a0a0a] text-sm font-semibold uppercase tracking-wide text-white">
 <Lock className="h-3.5 w-3.5" />
 Checkout
 </a>
 </div>
 <p className="mt-6 text-center text-xs">
 <a href="/shop" onClick={(event) => leave(event, "/shop")} className="font-medium uppercase tracking-wide text-[#0a0a0a]">
 Continue shopping →
 </a>
 </p>
 </footer>
 )}
 </div>
 </aside>
 </div>
 )}
 </>
 )
}
