export type PromoLine = { productId: string; variantId: string; quantity: number; unitPriceMinor: number }

/** Pure merchandise sum (minor units); negative prices and quantities count as 0. */
export function merchandiseTotalMinor(lines: PromoLine[]): number {
 return lines.reduce((sum, line) => sum + Math.max(0, line.unitPriceMinor) * Math.max(0, line.quantity), 0)
}

/** Pure discount math (minor units): percent rounds to the nearest cent,
 * fixed is taken as-is, and a discount never exceeds its base. */
export function discountFor(method: "percent" | "fixed", value: number, base: number): number {
  if (base <= 0 || value <= 0) return 0
  const raw = method === "percent" ? Math.round((base * value) / 100) : value
  return Math.min(base, Math.max(0, raw))
}

/** "Spend this much, get that much off", repeating for every full tier the
 * merchandise covers. A $20 off per $100 spent on $250 of goods is $40 off. */
export function amountOffFor(value: number, tier: number, base: number): number {
  if (base <= 0 || value <= 0 || tier <= 0) return 0
  const times = Math.floor(base / tier)
  return Math.min(base, Math.max(0, times * value))
}

/** "Buy X, get Y free": the cheapest eligible units are the ones given away,
 * and the deal repeats for every full group. Buy 2 get 1 on six units frees
 * the two cheapest. */
export function buyXGetYFor(lines: PromoLine[], buy: number, free: number): number {
  if (buy <= 0 || free <= 0) return 0
  const units: number[] = []
  for (const line of lines) {
    const quantity = Math.max(0, line.quantity)
    const price = Math.max(0, line.unitPriceMinor)
    for (let i = 0; i < quantity; i += 1) units.push(price)
  }
  units.sort((a, b) => a - b)
  const perDeal = buy + free
  const deals = Math.floor(units.length / perDeal)
  return units.slice(0, deals * free).reduce((sum, price) => sum + price, 0)
}
