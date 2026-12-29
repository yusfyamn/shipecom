import { useMemo, useState } from "react"
import { Icon } from "@/components/Icon"
import { addLine } from "@/lib/cart"
import { formatPrice } from "@/lib/money"
import type { Product, ProductVariant } from "@/lib/types"

type Choice = Record<string, string>

const MAX_QTY = 20

function isColor(title: string) {
 return title.toLowerCase().includes("color")
}

/** Panel color names are words, not CSS colors. Map the common ones; anything else gets a neutral swatch. */
const SWATCHES: Record<string, string> = {
  black: "#171717",
  white: "#ffffff",
  grey: "#9ca3af",
  gray: "#9ca3af",
  charcoal: "#374151",
  navy: "#1e3a5f",
  blue: "#2563eb",
  red: "#dc2626",
  green: "#16a34a",
  olive: "#808000",
  beige: "#d6c7ae",
  cream: "#f5f0e6",
  brown: "#795548",
  tan: "#d2b48c",
  pink: "#ec4899",
  purple: "#7e57c2",
  yellow: "#eab308",
  orange: "#ea580c",
}

function swatchOf(value: string): string {
  return SWATCHES[value.trim().toLowerCase()] ?? "#e5e5e5"
}

function matches(variant: ProductVariant, choice: Choice) {
 return variant.options.every((option) => choice[option.option?.title ?? ""] === option.value)
}

/**
 * The buying column of a product page: price, color and size, quantity, and
 * the button that drops the chosen variant into the cart.
 */
export function ProductBuy({ product }: { product: Product }) {
 const groups = useMemo(() => {
 const found = new Map<string, string[]>()
 for (const variant of product.variants) {
 for (const option of variant.options) {
 const title = option.option?.title ?? "Option"
 const values = found.get(title) ?? []
 if (!values.includes(option.value)) values.push(option.value)
 found.set(title, values)
 }
 }
 return [...found.entries()]
 }, [product.variants])

 const first = product.variants.find((variant) => (variant.inventory_quantity ?? 0) > 0) ?? product.variants[0]
 const [choice, setChoice] = useState<Choice>(
 Object.fromEntries(first?.options.map((option) => [option.option?.title ?? "", option.value]) ?? []),
 )
 const [quantity, setQuantity] = useState(1)
 const [added, setAdded] = useState(false)

 const variant = product.variants.find((item) => matches(item, choice)) ?? null
 const price = variant?.prices[0]?.amount ?? null
 const compareAt = variant?.compare_at_price ?? null
 const discounted = compareAt !== null && price !== null && compareAt > price
 const stock = variant?.inventory_quantity ?? 0
 const soldOut = variant !== null && stock === 0
 const limit = Math.max(1, Math.min(MAX_QTY, stock || MAX_QTY))

  function pick(title: string, value: string) {
    setChoice({ ...choice, [title]: value })
    setAdded(false)
  }

  /** An option is gone when every combination that uses it is out of stock. */
  function exhausted(title: string, value: string) {
    const matching = product.variants.filter((item) =>
      item.options.some((option) => (option.option?.title ?? "") === title && option.value === value),
    )
    return matching.length > 0 && matching.every((item) => (item.inventory_quantity ?? 0) === 0)
  }

 function add() {
 if (!variant || soldOut) return
 addLine({
 productId: product.id,
 variantId: variant.id,
 quantity,
 unitPriceAmount: variant.prices[0]?.amount ?? 0,
 title: product.title,
 variantTitle: variant.title,
 thumbnail: product.thumbnail,
 handle: product.handle,
 })
 setAdded(true)
 window.setTimeout(() => setAdded(false), 1600)
 }

 return (
 <div className="mt-5 flex flex-col gap-5">
 {price !== null && (
 <div className="flex items-baseline gap-2">
 {discounted && <span className="text-sm text-[#a3a3a3] line-through">{formatPrice(compareAt)}</span>}
 <span className="text-[1.7rem] font-medium leading-none tracking-tight">{formatPrice(price)}</span>
 </div>
 )}

 {groups.map(([title, values]) => (
 <div key={title} data-option={title}>
 <p className="mb-2 text-[13px] text-[#737373]">
 {title}
 {choice[title] && <span className="text-[#0a0a0a]"> · {choice[title]}</span>}
 </p>
 {isColor(title) ? (
 <div className="flex flex-wrap gap-2">
                {values.map((value) => {
                  const active = choice[title] === value
                  const gone = exhausted(title, value)
                  return (
                    <button
                      type="button"
                      key={value} data-value={value}
                      aria-label={value}
                      aria-pressed={active}
                      aria-disabled={gone}
                      onClick={() => !gone && pick(title, value)}
                      className={`h-8 w-8 rounded-full border transition-transform ${
                        gone
                          ? "cursor-not-allowed opacity-30"
                          : active
                            ? "scale-110 border-[#0a0a0a]"
                            : "border-[#e5e5e5] hover:border-[#a3a3a3]"
                      }`}
                      style={{ backgroundColor: swatchOf(value) }}
                    />
                  )
                })}
 </div>
 ) : (
 <div className="flex flex-wrap gap-2">
                {values.map((value) => {
                  const active = choice[title] === value
                  const gone = exhausted(title, value)
                  return (
                    <button
                      type="button"
                      key={value} data-value={value}
                      aria-pressed={active}
                      aria-disabled={gone}
                      onClick={() => !gone && pick(title, value)}
                      className={`h-9 min-w-9 rounded-full border px-3 text-[13px] transition-colors ${
                        gone
                          ? "cursor-not-allowed border-[#e5e5e5] text-[#d4d4d4] line-through"
                          : active
                            ? "border-[#0a0a0a] bg-[#0a0a0a] text-white"
                            : "border-[#e5e5e5] text-[#404040] hover:border-[#a3a3a3]"
                      }`}
                    >
                      {value}
                    </button>
                  )
                })}
 </div>
 )}
 </div>
 ))}

 {!soldOut && (
 <div className="flex items-center gap-3">
 <span className="text-[13px] text-[#737373]">Quantity</span>
 <div className="inline-flex items-center rounded-full border border-[#e5e5e5]">
 <button
 type="button"
 aria-label="Decrease quantity"
 onClick={() => setQuantity((value) => Math.max(1, value - 1))}
 className="flex h-8 w-8 items-center justify-center text-[#737373] hover:text-[#0a0a0a]"
 >
 <Icon name="minus" className="h-3.5 w-3.5" />
 </button>
 <span className="min-w-5 text-center text-sm tabular-nums">{quantity}</span>
 <button
 type="button"
 data-testid="quantity-up" aria-label="Increase quantity"
 onClick={() => setQuantity((value) => Math.min(limit, value + 1))}
 className="flex h-8 w-8 items-center justify-center text-[#737373] hover:text-[#0a0a0a]"
 >
 <Icon name="plus" className="h-3.5 w-3.5" />
 </button>
 </div>
 </div>
 )}

 <button
 type="button"
 disabled={!variant || soldOut}
 data-testid="add-to-cart" onClick={add}
 className={`flex h-12 items-center justify-center gap-2 rounded-full text-sm font-semibold text-white transition-colors disabled:bg-[#d4d4d4] ${
 added ? "bg-[#15803d]" : "bg-[#0a0a0a] hover:bg-[#262626]"
 }`}
 >
 {soldOut ? (
 "Sold out"
 ) : added ? (
 "Added"
 ) : (
 <>
 <Icon name="bag" className="h-[18px] w-[18px]" stroke={1.6} />
 Add to cart
 </>
 )}
 </button>
 </div>
 )
}
