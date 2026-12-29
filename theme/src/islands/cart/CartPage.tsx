import { useStore } from "@nanostores/react"
import { ArrowRight, Lock, Minus, Plus, ShoppingBag, X } from "lucide-react"
import { useEffect, useState } from "react"
import { $count, $lines, $subtotal, hydrate, removeLine, setQuantity } from "@/lib/cart"
import { siteContainer } from "@/lib/layout"
import { formatPrice } from "@/lib/money"
import { useStoreSettings } from "@/lib/settings"
import type { CartLine } from "@/lib/types"

function Line({ line }: { line: CartLine }) {
 return (
 <li className="border-t border-[#f0f0f0] py-6 sm:py-10">
 <div className="flex items-start gap-4 sm:gap-6">
 <a href={`/product/${line.handle}`} className="aspect-[3/4] w-28 shrink-0 overflow-hidden rounded-lg bg-[#fafafa] sm:w-36">
 {line.thumbnail && <img src={line.thumbnail} alt="" className="h-full w-full object-cover" />}
 </a>
 <div className="flex min-w-0 flex-1 flex-col">
 <div className="flex items-start gap-2">
 <div className="min-w-0 flex-1">
 <a href={`/product/${line.handle}`} className="text-sm font-medium text-[#0a0a0a]">{line.title}</a>
 {line.variantTitle && <p className="mt-1 text-sm text-[#737373]">{line.variantTitle}</p>}
 <p className="mt-2 text-base font-medium tabular-nums sm:text-lg">{formatPrice(line.unitPriceAmount * line.quantity)}</p>
 {line.quantity > 1 && <p className="mt-0.5 text-xs text-[#a3a3a3]">{formatPrice(line.unitPriceAmount)} each</p>}
 </div>
 <button type="button" aria-label="Remove" onClick={() => removeLine(line.variantId)} className="rounded-full p-2 text-[#a3a3a3] hover:bg-[#fafafa] hover:text-[#525252]">
 <X className="h-5 w-5" />
 </button>
 </div>
 <div className="mt-4 inline-flex w-fit items-center rounded-full border border-[#f0f0f0]">
 <button type="button" aria-label="Decrease quantity" onClick={() => setQuantity(line.variantId, line.quantity - 1)} className="flex h-9 w-9 items-center justify-center text-[#525252] hover:text-[#0a0a0a]">
 <Minus className="h-3.5 w-3.5" />
 </button>
 <span className="w-7 text-center text-sm font-medium tabular-nums">{line.quantity}</span>
 <button type="button" aria-label="Increase quantity" onClick={() => setQuantity(line.variantId, line.quantity + 1)} className="flex h-9 w-9 items-center justify-center text-[#525252] hover:text-[#0a0a0a]">
 <Plus className="h-3.5 w-3.5" />
 </button>
 </div>
 </div>
 </div>
 </li>
 )
}

/** Full cart page. Reads the same store as the drawer. */
export function CartPage() {
 const store = useStoreSettings()
 const lines = useStore($lines)
 const subtotal = useStore($subtotal)
 const shipping = Math.max(0, store.shippingAmountMinor ?? 0)
 const count = useStore($count)
 const [ready, setReady] = useState(false)

 useEffect(() => {
 void hydrate().then(() => setReady(true))
 }, [])

 if (!ready) return <section className={`${siteContainer} pt-10 pb-16 lg:pt-16`} />

 if (lines.length === 0) {
 return (
 <section className="flex flex-col items-center px-6 py-24 text-center">
 <div className="flex h-24 w-24 items-center justify-center rounded-full bg-[#fafafa]">
 <ShoppingBag className="h-10 w-10 text-[#d4d4d4]" strokeWidth={1.5} />
 </div>
 <h1 className="mt-6 text-xl font-medium">Your cart is empty</h1>
 <p className="mt-2 max-w-xs text-sm leading-relaxed text-[#737373]">Add a piece and it will show up here.</p>
 <a href="/shop" className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#0a0a0a] px-8 py-3 text-sm font-semibold text-white">
 Browse products <ArrowRight className="h-4 w-4" />
 </a>
 </section>
 )
 }

 return (
 <section className={`${siteContainer} pt-10 pb-16 lg:pt-16`}>
 <h1 className="flex flex-wrap items-baseline gap-x-2 text-4xl font-medium tracking-tight sm:text-5xl">
 Cart
 <span className="text-2xl font-normal text-[#737373] sm:text-3xl">({count})</span>
 </h1>

 <div className="mt-10 lg:mt-12 lg:grid lg:grid-cols-12 lg:items-start lg:gap-x-12 xl:gap-x-14">
 <ul className="lg:col-span-7">
 {lines.map((line) => <Line key={line.variantId} line={line} />)}
 </ul>

 <aside className="mt-12 rounded-lg border border-[#f0f0f0] p-6 lg:col-span-5 lg:mt-0 lg:p-8">
 <h2 className="text-2xl font-medium tracking-tight">Order summary</h2>
 <dl className="mt-8 space-y-5 text-sm">
 <div className="flex items-center justify-between text-[#525252]">
 <dt>Subtotal</dt>
 <dd className="font-medium text-[#0a0a0a] tabular-nums">{formatPrice(subtotal)}</dd>
 </div>
 <div className="flex items-center justify-between text-[#525252]">
 <dt>Shipping</dt>
 <dd className={shipping > 0 ? "font-medium text-[#0a0a0a] tabular-nums" : "font-medium text-[#15803d]"}>
 {shipping > 0 ? formatPrice(shipping) : "Free"}
 </dd>
 </div>
 <div className="flex items-baseline justify-between border-t border-[#f0f0f0] pt-5">
 <dt className="text-base font-medium text-[#0a0a0a]">Total</dt>
 <dd className="text-base font-medium tabular-nums">{formatPrice(subtotal + shipping)}</dd>
 </div>
 </dl>
 <a href="/checkout" className="mt-10 flex items-center justify-center gap-2 rounded-full bg-[#0a0a0a] py-3.5 text-sm font-medium uppercase tracking-wide text-white">
 <Lock className="h-4 w-4" />
 Checkout
 </a>
 <p className="mt-4 text-center text-xs">
 <a href="/shop" className="font-medium uppercase tracking-wide text-[#0a0a0a]">Continue shopping →</a>
 </p>
 </aside>
 </div>
 </section>
 )
}
