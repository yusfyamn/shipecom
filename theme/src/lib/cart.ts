import { atom, computed } from "nanostores"
import type { CartLine } from "./types"

/**
 * The cart lives in the browser. Astro islands are separate React trees, so a
 * shared nanostores atom is what lets the header badge and the drawer see the
 * same lines. Prices are re-read from the engine on load, so a price changed
 * in the panel is what the customer pays.
 */
const KEY = "varn-cart"
const MAX_QTY = 20

export const $lines = atom<CartLine[]>([])
export const $open = atom(false)
export const $count = computed($lines, (lines) => lines.reduce((sum, line) => sum + line.quantity, 0))
export const $subtotal = computed($lines, (lines) =>
  lines.reduce((sum, line) => sum + line.unitPriceAmount * line.quantity, 0),
)

function save(lines: CartLine[]) {
  $lines.set(lines)
  localStorage.setItem(KEY, JSON.stringify(lines))
}

export function addLine(line: CartLine) {
  const lines = $lines.get()
  const existing = lines.find((item) => item.variantId === line.variantId)
  save(
    existing
      ? lines.map((item) =>
          item.variantId === line.variantId
            ? { ...item, quantity: Math.min(MAX_QTY, item.quantity + line.quantity) }
            : item,
        )
      : [...lines, { ...line, quantity: Math.min(MAX_QTY, line.quantity) }],
  )
  $open.set(true)
}

export function setQuantity(variantId: string, quantity: number) {
  if (quantity < 1) return removeLine(variantId)
  save($lines.get().map((line) => (line.variantId === variantId ? { ...line, quantity: Math.min(MAX_QTY, quantity) } : line)))
}

export function removeLine(variantId: string) {
  save($lines.get().filter((line) => line.variantId !== variantId))
}

export function clearCart() {
  save([])
}

/** Read the saved cart, then replace its prices with the current ones. */
export async function hydrate() {
  const raw = localStorage.getItem(KEY)
  if (!raw) return
  let lines: CartLine[] = []
  try {
    const parsed = JSON.parse(raw)
    if (Array.isArray(parsed)) lines = parsed.filter((line) => line && typeof line.variantId === "string")
  } catch {
    localStorage.removeItem(KEY)
  }
  if (lines.length === 0) return
  $lines.set(lines)

  try {
    const response = await fetch("/api/store/cart/reprice", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ variantIds: lines.map((line) => line.variantId) }),
    })
    if (!response.ok) return
    const { quoteSchema } = await import("./contracts")
    const { prices } = quoteSchema.parse(await response.json())
    save(
      lines
        .filter((line) => prices[line.variantId])
        .map((line) => ({ ...line, unitPriceAmount: prices[line.variantId].priceAmount })),
    )
  } catch {
    // The saved prices stand until the next page load.
  }
}
