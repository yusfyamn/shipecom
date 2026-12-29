import { useStore } from "@nanostores/react"
import { Lock } from "lucide-react"
import { useEffect, useState, type FormEvent } from "react"
import { $lines, $subtotal, hydrate } from "@/lib/cart"
import { siteContainer } from "@/lib/layout"
import { formatPrice } from "@/lib/money"
import { useStoreSettings } from "@/lib/settings"

const inputClass =
  "w-full rounded-lg border border-[#e5e5e5] bg-white px-3.5 py-2.5 text-sm outline-none transition-colors placeholder:text-[#a3a3a3] focus:border-[#0a0a0a]"
const labelClass = "mb-1.5 block text-xs font-medium uppercase tracking-wide text-[#737373]"

function Field({ label, ...props }: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="block">
      <span className={labelClass}>{label}</span>
      <input {...props} className={inputClass} />
    </label>
  )
}

/** Checkout form. Prices are recomputed on the server; this only collects the address and hands off to payment. */
export function CheckoutPage() {
 const store = useStoreSettings()
  const lines = useStore($lines)
  const subtotal = useStore($subtotal)
  const [ready, setReady] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
 const [promo, setPromo] = useState("")
 const [discount, setDiscount] = useState(0)
 const shipping = Math.max(0, store.shippingAmountMinor ?? 0)
 const total = Math.max(0, subtotal - discount) + shipping
 const [promoNote, setPromoNote] = useState<string | null>(null)
 const [remembered, setRemembered] = useState<string | null>(null)

 useEffect(() => {
 void hydrate().then(() => setReady(true))
 }, [])

 /** Ask the server what this code is worth. The amount comes back in minor units. */
 async function previewPromo(code: string) {
 const trimmed = code.trim()
 if (!trimmed) {
 setDiscount(0)
 setPromoNote(null)
 return
 }
 try {
 const response = await fetch("/api/store/promotions", {
 method: "POST",
 headers: { "Content-Type": "application/json" },
 body: JSON.stringify({
 code: trimmed,
 lines: lines.map((line) => ({ variantId: line.variantId, quantity: line.quantity })),
 }),
 })
 const data = (await response.json().catch(() => null)) as
 | { merchandiseDiscountMinor?: number; rejectedCode?: { reason?: string } | null }
 | null
 const amount = data?.merchandiseDiscountMinor ?? 0
 setDiscount(amount)
 setPromoNote(amount > 0 ? null : "That code does not apply to this order.")
 } catch {
 setPromoNote("The code could not be checked. Please try again.")
 }
 }

 /** One reminder row per email. Later edits to the cart update it on submit. */
 function remember(event: FormEvent<HTMLInputElement>) {
 const email = event.currentTarget.value.trim()
 if (!email.includes("@") || email === remembered || lines.length === 0) return
 setRemembered(email)
 void fetch("/api/store/checkout", {
 method: "PUT",
 headers: { "Content-Type": "application/json" },
 body: JSON.stringify({
 email,
 items: lines.map((line) => ({ variantId: line.variantId, quantity: line.quantity })),
 }),
 }).catch(() => {})
 }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (lines.length === 0 || busy) return
    setBusy(true)
    setError(null)
    const form = new FormData(event.currentTarget)
    const shippingAddress = {
      email: String(form.get("email") ?? ""),
      firstName: String(form.get("firstName") ?? ""),
      lastName: String(form.get("lastName") ?? ""),
      phone: String(form.get("phone") ?? ""),
      address1: String(form.get("address1") ?? ""),
      city: String(form.get("city") ?? ""),
      province: String(form.get("province") ?? ""),
      postalCode: String(form.get("postalCode") ?? ""),
      countryCode: String(form.get("countryCode") ?? "US"),
    }
    try {
      const response = await fetch("/api/store/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: lines.map((line) => ({ variantId: line.variantId, quantity: line.quantity })),
 shippingAddress,
 promoCode: promo.trim() || null,
 }),
      })
 const data = (await response.json().catch(() => null)) as
 | { url?: string | null; orderId?: string; error?: string }
 | null
 // No payment session means nothing was placed. Stay here and say why.
 if (!response.ok || !data?.url) {
 setError(data?.error ?? "Checkout could not be started. Please try again.")
 setBusy(false)
 return
 }
 window.location.href = data.url
    } catch {
      setError("Checkout could not be started. Please try again.")
      setBusy(false)
    }
  }

  if (!ready) return <section className={`${siteContainer} py-16`} />

  if (lines.length === 0) {
    return (
      <section className={`${siteContainer} py-24 text-center`}>
        <h1 className="text-2xl font-medium tracking-tight">Your cart is empty</h1>
        <p className="mt-2 text-sm text-[#737373]">Add a piece before checking out.</p>
        <a href="/shop" className="mt-8 inline-flex rounded-full bg-[#0a0a0a] px-6 py-3 text-sm font-semibold text-white">
          Browse products
        </a>
      </section>
    )
  }

  return (
    <section className={`${siteContainer} py-10 pb-16 lg:py-14`}>
      <h1 className="text-4xl font-medium tracking-tight sm:text-5xl">Checkout</h1>

      <form onSubmit={submit} className="mt-10 lg:grid lg:grid-cols-12 lg:items-start lg:gap-x-12">
        <div className="lg:col-span-7">
          <h2 className="text-lg font-medium tracking-tight">Contact</h2>
          <div className="mt-4">
            <Field label="Email" name="email" type="email" autoComplete="email" required placeholder="you@example.com" onBlur={remember} />
          </div>

          <h2 className="mt-10 text-lg font-medium tracking-tight">Shipping address</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <Field label="First name" name="firstName" autoComplete="given-name" required />
            <Field label="Last name" name="lastName" autoComplete="family-name" required />
            <div className="sm:col-span-2">
              <Field label="Address" name="address1" autoComplete="street-address" required />
            </div>
            <Field label="City" name="city" autoComplete="address-level2" required />
            <Field label="State / Province" name="province" autoComplete="address-level1" />
            <Field label="Postal code" name="postalCode" autoComplete="postal-code" required />
            <Field label="Country code" name="countryCode" defaultValue="US" maxLength={2} required />
            <Field label="Phone (optional)" name="phone" type="tel" autoComplete="tel" />
          </div>

          <h2 className="mt-10 text-lg font-medium tracking-tight">Promo code</h2>
 <div className="mt-4 max-w-sm">
 <input
 value={promo}
 onChange={(event) => setPromo(event.target.value)}
 onBlur={(event) => void previewPromo(event.target.value)}
 placeholder="Optional"
 className={inputClass}
 />
 {promoNote && <p className="mt-2 text-xs text-[#737373]">{promoNote}</p>}
 </div>

          {error && (
            <p role="alert" className="mt-6 rounded-lg bg-[#fef2f2] px-4 py-3 text-sm text-[#b91c1c]">
              {error}
            </p>
          )}
        </div>

        <aside className="mt-12 rounded-lg border border-[#f0f0f0] p-6 lg:col-span-5 lg:mt-0 lg:p-8">
          <h2 className="text-2xl font-medium tracking-tight">Order summary</h2>
          <ul className="mt-6 divide-y divide-[#f0f0f0]">
            {lines.map((line) => (
              <li key={line.variantId} className="flex items-center gap-3 py-3">
                <span className="h-14 w-11 shrink-0 overflow-hidden rounded-md bg-[#fafafa]">
                  {line.thumbnail && <img src={line.thumbnail} alt="" className="h-full w-full object-cover" />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium">{line.title}</span>
                  {line.variantTitle && <span className="block text-xs text-[#737373]">{line.variantTitle}</span>}
                  <span className="block text-xs text-[#a3a3a3]">Qty {line.quantity}</span>
                </span>
                <span className="text-sm tabular-nums">{formatPrice(line.unitPriceAmount * line.quantity)}</span>
              </li>
            ))}
          </ul>
          <dl className="mt-6 space-y-4 text-sm">
            <div className="flex items-center justify-between text-[#525252]">
              <dt>Subtotal</dt>
              <dd className="font-medium text-[#0a0a0a] tabular-nums">{formatPrice(subtotal)}</dd>
            </div>
 {discount > 0 && (
 <div className="flex items-center justify-between text-[#525252]">
 <dt>Discount</dt>
 <dd className="font-medium text-[#15803d] tabular-nums">−{formatPrice(discount)}</dd>
 </div>
 )}
 <div className="flex items-center justify-between text-[#525252]">
 <dt>Shipping</dt>
 <dd className={shipping > 0 ? "font-medium text-[#0a0a0a] tabular-nums" : "font-medium text-[#15803d]"}>
 {shipping > 0 ? formatPrice(shipping) : "Free"}
 </dd>
 </div>
 <div className="flex items-baseline justify-between border-t border-[#f0f0f0] pt-4">
 <dt className="text-base font-medium">Total</dt>
 <dd className="text-base font-medium tabular-nums">{formatPrice(total)}</dd>
 </div>
          </dl>
          <button
            type="submit"
            disabled={busy}
            className="mt-8 flex w-full items-center justify-center gap-2 rounded-full bg-[#0a0a0a] py-3.5 text-sm font-medium uppercase tracking-wide text-white disabled:opacity-50"
          >
            <Lock className="h-4 w-4" />
            {busy ? "Processing…" : "Pay securely"}
          </button>
          <p className="mt-3 text-center text-xs text-[#a3a3a3]">{store.policies.paymentDetail}</p>
        </aside>
      </form>
    </section>
  )
}
