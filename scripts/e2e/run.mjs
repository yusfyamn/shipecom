import assert from "node:assert/strict"
import { createHmac } from "node:crypto"
import { mkdirSync, writeFileSync, existsSync } from "node:fs"
import { chromium } from "playwright-core"
import { catalogSchema, detailSchema, quoteSchema } from "../../theme/src/lib/contracts.ts"

const { E2E_STORE: store, E2E_PANEL: panel, STRIPE_WEBHOOK_SECRET: secret } = process.env
assert.ok([store, panel].every(url => /^http:\/\/127\.0\.0\.1:\d+$/.test(url)))
assert.ok(secret && process.env.PAYMENT_SKIP_SESSION === "1" && process.env.STRIPE_SECRET_KEY === "sk_test_local_only")
const dir = ".data/e2e/" + Date.now()
mkdirSync(dir, { recursive: true })
const steps = []
let browser, page, stage
function step(name) {
  stage = name
  steps.push(name)
  console.log("Checking", name)
}
async function request(path, body, headers = {}) {
  const res = await fetch(store + "/api/store/" + path, {
    method: body ? "POST" : "GET", redirect: "error", signal: AbortSignal.timeout(30000),
    headers: { "Content-Type": "application/json", ...headers },
    body: body && JSON.stringify(body),
  })
  assert.ok(res.ok, path + " HTTP " + res.status)
  return res.json()
}
async function open(viewport) {
  await page?.close()
  page = await browser.newPage({ viewport, isMobile: viewport.width < 500, hasTouch: viewport.width < 500 })
  page.setDefaultTimeout(20000)
}
async function cart(product, variant, settings, viewport) {
  step("variant-" + viewport.width)
  await open(viewport)
  await page.goto(store + "/product/" + product.handle)
  const buy = page.locator('astro-island[component-url*=ProductBuy]:not([ssr])')
  await buy.waitFor()
  for (const option of variant.options) {
    const group = buy.locator("[data-option]").filter({ has: page.getByRole("button", {name: option.value, exact: true}) })
    const index = await group.evaluateAll((nodes, title) => nodes.findIndex(node => node.dataset.option === title), option.option.title)
    assert.ok(index >= 0)
    await group.nth(index).getByRole("button", { name: option.value, exact: true }).click()
  }
  await buy.getByTestId("quantity-up").click()
  await buy.getByTestId("add-to-cart").click()
  await page.waitForFunction(id => {
    const line = JSON.parse(localStorage.getItem("varn-cart") || "[]")[0]
    return line?.variantId === id && line.quantity === 2
  }, variant.id)
  step("cart-" + viewport.width)
  // Simulate an old client price. The server must correct it on reload.
  await page.evaluate(() => {
    const lines = JSON.parse(localStorage.getItem("varn-cart"))
    lines[0].unitPriceAmount = 1
    localStorage.setItem("varn-cart", JSON.stringify(lines))
  })
  await page.goto(store + "/cart")
  const amount = variant.prices[0].amount
  await page.waitForFunction(value => JSON.parse(localStorage.getItem("varn-cart"))[0].unitPriceAmount === value, amount)
  const fmt = new Intl.NumberFormat(settings.locale, { style: "currency", currency: settings.currency })
  const subtotal = fmt.format(2 * amount / 10 ** fmt.resolvedOptions().maximumFractionDigits)
  await page.waitForFunction(value => Array.from(document.querySelectorAll("dd")).some(el => el.textContent === value), subtotal)
  assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1))
}

async function refund(product, variant, settings) {
  step("checkout")
  const stock = async () => {
    const { product: current } = detailSchema.parse(await request("products/" + product.handle))
    return current.variants.find(v => v.id === variant.id).inventory_quantity
  }
  const before = await stock()
  const order = await request("checkout", {
    items: [{ variantId: variant.id, quantity: 2 }],
    shippingAddress: { firstName: "Demo", lastName: "Test", email: "e2e@example.com",
      address1: "1 Test Street", postalCode: "10001", city: "Testville", countryCode: "US" },
  })
  assert.equal(order.url, "about:payment")
  assert.equal(order.totalAmount, 2 * variant.prices[0].amount + settings.shippingAmountMinor)
  assert.equal(await stock(), before - 2)
  step("duplicate-payment")
  const event = { type: "checkout.session.completed", data: { object: {
    payment_status: "paid", id: "cs_demo_" + order.orderId, client_reference_id: order.orderId,
    currency: settings.currency.toLowerCase(), amount_total: order.totalAmount,
  } } }
  const time = Math.floor(Date.now() / 1000)
  const digest = createHmac("sha256", secret).update(time + "." + JSON.stringify(event)).digest("hex")
  for (let i = 0; i < 2; i++) {
    const response = await request("stripe/webhook", event, { "stripe-signature": "t=" + time + ",v1=" + digest })
    assert.equal(response.received, true)
  }
  assert.equal(await stock(), before - 2)
  step("admin-login")
  await open({ width: 1440, height: 960 })
  await page.goto(panel + "/login")
  await page.locator('[name=email]').fill("admin@shipecom.local")
  await page.locator('[name=password]').fill("shipecom")
  await page.locator('form button[type=submit]').click()
  await page.waitForURL(url => !url.pathname.startsWith("/login"))
  step("admin-refund")
  await page.goto(panel + "/orders/" + order.orderId)
  await page.locator('[data-payment-status="captured"],[data-payment-status="paid"]').first().waitFor()
  await page.getByTestId("refund-open").click()
  await page.getByTestId("refund-confirm").click()
  await page.getByTestId("refund-recorded").waitFor()
  await page.reload()
  await page.getByTestId("refund-recorded").waitFor()
  assert.equal(await stock(), before)
}

try {
  step("catalog-contract")
  const { items } = catalogSchema.parse(await request("products?limit=60"))
  const { settings } = await request("settings")
  const available = p => p.variants.filter(v => v.inventory_quantity >= 2 && v.options.length)
  const product = items.find(p => available(p).length > 1)
  assert.ok(product, "Demo requires a product with selectable variants")
  const variant = available(product)[1]
  const quote = quoteSchema.parse(await request("cart/reprice", { variantIds: [variant.id] }))
  assert.equal(quote.prices[variant.id].priceAmount, variant.prices[0].amount)
  assert.equal(variant.prices[0].currency_code.toUpperCase(), settings.currency)
  step("chromium")
  const brave = "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser"
  browser = await chromium.launch({ executablePath: process.env.E2E_BROWSER || (existsSync(brave) ? brave : undefined) })
  for (const viewport of [{ width: 1440, height: 900 }, { width: 390, height: 844 }]) {
    await cart(product, variant, settings, viewport)
  }
  await refund(product, variant, settings)
  step("passed")
} catch (error) {
  if (page && stage !== "admin-login") {
    await page.screenshot({ path: dir + "/failure.png", mask: [page.locator("input,textarea,[contenteditable]")],
      style: "body * { color: transparent !important; text-shadow: none !important; background-image: none !important } img,svg,video,canvas { visibility:hidden!important }" }).catch(() => {})
  }
  console.error("Failed at", stage, dir)
  throw error
} finally {
  writeFileSync(dir + "/steps.json", JSON.stringify({ steps, passed: stage === "passed" }, null, 2))
  await browser?.close()
}
