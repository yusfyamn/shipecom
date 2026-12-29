import { Check } from "lucide-react"
import { useEffect } from "react"
import { clearCart } from "@/lib/cart"
import { siteContainer } from "@/lib/layout"

/**
 * Shown once the provider sends the shopper back. Checkout never lands here
 * unpaid: without a payment session it stays on the form and shows the error.
 */
export function OrderSuccess({ displayId, pending }: { displayId: string; pending: boolean }) {
  useEffect(() => {
    clearCart()
  }, [])

  return (
    <section className={`${siteContainer} flex flex-col items-center py-24 text-center`}>
      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-[#f0fdf4]">
        <Check className="h-7 w-7 text-[#15803d]" strokeWidth={2} />
      </span>
 <h1 className="mt-6 text-3xl font-medium tracking-tight">
 {pending ? "Order received" : "Order confirmed"}
 </h1>
 {displayId && <p className="mt-2 text-sm text-[#737373]">Order #{displayId}</p>}
 <p className="mt-3 max-w-sm text-sm leading-relaxed text-[#737373]">
 {pending
 ? "Your order is saved, but payment is not set up yet, so nothing has been charged."
 : "Thank you. We will email your receipt and shipping updates."}
 </p>
      <a href="/shop" className="mt-8 inline-flex rounded-full bg-[#0a0a0a] px-6 py-3 text-sm font-semibold text-white">
        Continue shopping
      </a>
    </section>
  )
}
