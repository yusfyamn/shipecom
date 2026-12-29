/**
 * End-to-end smoke test against a running stack (panel + theme).
 *
 *   docker compose up -d   (or: npm run dev + theme dev)
 *   npm run smoke -- --demo (only on a disposable local stack)
 *
 * Exercises the flows a store cannot ship without: catalog, settings,
 * checkout (refused when no payment provider is configured), and customer auth.
 * With --demo, creates one demo account per run, and an order only when Stripe is configured.
 */
import { readFileSync } from "node:fs"

const session = process.argv.includes("--session")
  ? JSON.parse(readFileSync(".data/dev-session.json", "utf8"))
  : null
if (session) process.kill(session.pid, 0)
const base = session?.storefront ?? process.env.SMOKE_BASE_URL ?? "http://127.0.0.1:4322"
const panelBase = session?.panel ?? process.env.SMOKE_PANEL_URL ?? "http://127.0.0.1:3000"

const demo = process.argv.includes("--demo")
if (demo && ![base, panelBase].every(value => {
  const url = new URL(value)
  return ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname) && !url.username && !url.password
})) {
  throw new Error("--demo requires local URLs. Omit it for read-only checks.")
}

let failures = 0
function check(name, ok, extra = "") {
  console.log(`${ok ? "✓" : "✗"} ${name}${extra ? ` — ${extra}` : ""}`)
  if (!ok) failures += 1
}

async function json(path, options = {}) {
  const res = await fetch(`${base}${path}`, { ...options, redirect: "error" })
  const data = await res.json().catch(() => null)
  return { res, data }
}

const [panel, storefront, products] = await Promise.all([
  fetch(`${panelBase}/login`),
  fetch(`${base}/shop`),
  json("/api/store/products?limit=3"),
])
check("panel sign-in page answers", panel.ok && (await panel.text()).includes("<form"))
check("storefront renders the shop", storefront.ok && (await storefront.text()).includes("data-store-listing"))
check("catalog lists products", products.res.ok && products.data?.items?.length > 0, `${products.data?.count ?? 0} products`)

// The theme reads these shapes with no runtime validation (theme/src/lib/types.ts
// and theme/src/lib/settings.ts), so a renamed field fails silently there.
const product = products.data?.items?.find((item) => item.thumbnail?.startsWith("/") && !item.thumbnail.startsWith("//")) ?? products.data?.items?.[0]
check(
 "product list matches the theme's shape",
 product != null &&
 typeof product.handle === "string" &&
 Array.isArray(product.variants) &&
 Array.isArray(product.images) &&
 Array.isArray(product.categories),
)
if (product?.thumbnail?.startsWith("/") && new URL(product.thumbnail, base).origin === new URL(base).origin) {
  const photo = await fetch(new URL(product.thumbnail, base))
  check("demo photo loads from the storefront", photo.ok && photo.headers.get("content-type")?.startsWith("image/"), `status ${photo.status}`)
}

const settings = await json("/api/store/settings")
const settingsFields = ["name", "locale", "currency", "announcement", "featuredCollection", "shippingDetail", "returnsDetail", "email"]
check(
 "settings match the theme's shape",
 settings.res.ok && settingsFields.every((field) => typeof settings.data?.settings?.[field] === "string"),
 settings.data?.settings?.name,
)

const categories = await json("/api/store/categories")
check("categories are a list", categories.res.ok && Array.isArray(categories.data?.categories))

if (demo) {
  const variant = product?.variants?.[0]
  const quantity = 2
  const repriced = await json("/api/store/cart/reprice", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ variantIds: variant ? [variant.id] : [] }),
  })
  const checkout = await json("/api/store/checkout", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({
      items: [{ variantId: variant?.id, quantity }],
      shippingAddress: {
        email: "smoke@example.com",
        firstName: "Smoke",
        lastName: "Test",
        address1: "1 Test Street",
        city: "Testville",
        postalCode: "10001",
        countryCode: "US",
      },
    }),
  })
  // Without a provider, checkout stops before writing anything. With one, it
  // returns the hosted session the shopper is sent to.
  const checkoutOk = process.env.STRIPE_SECRET_KEY
   ? checkout.res.ok && Boolean(checkout.data.orderId) && Boolean(checkout.data.url)
   : checkout.res.status === 400 && !checkout.data?.orderId
  check("checkout needs a payment provider", checkoutOk, `status ${checkout.res.status}`)

  // Money is integer minor units end to end. No promo, so the charge is the
  // goods plus the flat shipping fee from store settings. 0 means free.
  const unitMinor = variant?.prices?.[0]?.amount
  const shippingMinor = Number(settings.data?.settings?.shippingAmountMinor) || 0
  const expectedTotal = Number.isInteger(unitMinor) ? unitMinor * quantity + shippingMinor : null
  const quote = repriced.data?.prices?.[variant?.id]
  check(
   "cart reprices against the store API",
   repriced.res.ok && Number.isInteger(unitMinor) && quote?.priceAmount === unitMinor,
  )
  if (process.env.STRIPE_SECRET_KEY) {
    check("order total is goods plus the flat shipping fee", expectedTotal !== null && checkout.data?.totalAmount === expectedTotal)
  }

  const email = `smoke-${Date.now()}@example.com`
  const register = await fetch(`${base}/api/store/auth/register`, {
    redirect: "error",
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ email, password: "smoke-password", first_name: "Smoke", last_name: "Test" }),
  })
  const cookie = register.headers.get("set-cookie") ?? ""
  check("register sets a session", register.ok && cookie.length > 0)

  const me = await json("/api/store/auth/me", { headers: { cookie } })
  check("session reads back", me.res.ok && me.data?.customer?.email === email)

  const orders = await json("/api/store/orders", { headers: { cookie } })
  check("orders endpoint answers", orders.res.ok && Array.isArray(orders.data?.orders))
} else {
  console.log("Read-only mode. Use --demo on a disposable local stack for cart, checkout and auth.")
}

if (failures > 0) {
  console.error(`\n${failures} smoke check(s) failed against ${base}`)
  process.exit(1)
}
console.log(`\nAll smoke checks passed against ${base}`)
