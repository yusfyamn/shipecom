import type { OrderRecord } from "@/server/db/types"

/** Auth facts copied onto a demo order so the seed can rebuild the customer row. */
type DemoCustomer = { hasPassword?: boolean; phone?: string; marketingOptIn?: boolean }

const names = [
  ["Jane Cooper", "jane@example.com", "individual"],
  ["John Smith", "john@example.com", "individual"],
  ["Acme Corp", "orders@acme.example.com", "corporate"],
  ["Emily Davis", "emily@example.com", "individual"],
  ["Northwind LLC", "billing@northwind.example.com", "corporate"],
  ["Michael Brown", "michael@example.com", "individual"],
  ["Sarah Wilson", "sarah@example.com", "individual"],
  ["Lakeview Inc.", "hello@lakeview.example.com", "corporate"],
] as const

const customerAuthByEmail: Record<string, DemoCustomer> = {
 "jane@example.com": { hasPassword: true, phone: "+1 532 111 2233", marketingOptIn: true },
 "john@example.com": { hasPassword: false },
 "emily@example.com": { hasPassword: true, phone: "+1 533 444 5566" },
 "michael@example.com": { hasPassword: false },
}

const statuses = ["pending", "processing", "shipped", "delivered", "cancelled", "refunded"] as const
const payments = ["pending", "captured", "captured", "captured", "failed", "refunded"] as const
const carriers = ["UPS", "FedEx", "DHL", "USPS"]

/** The catalog the demo orders are bought from, in `seed-catalog.ts`. Prices are minor units. */
const DEMO_CATALOG = [
 { id: "prod_black_tee", name: "Heavyweight tee", sku: "TEE-BLK", price: 4800 },
 { id: "prod_wash_tee", name: "Acid wash tee", sku: "TEE-WSH", price: 5400 },
 { id: "prod_black_sweat", name: "Crewneck sweatshirt", sku: "SWT-BLK", price: 9800 },
 { id: "prod_gray_sweat", name: "Logo sweatshirt", sku: "SWT-GRY", price: 10800 },
 { id: "prod_wash_sweat", name: "Acid wash sweatshirt", sku: "SWT-WSH", price: 11200 },
 { id: "prod_gray_jogger", name: "Relaxed joggers", sku: "JOG-GRY", price: 8800 },
 { id: "prod_wash_jogger", name: "Acid wash joggers", sku: "JOG-WSH", price: 9400 },
] as const

/** Same demo orders as the legacy JSON seed — used for Postgres seed. */
export function buildDemoOrderRows(): OrderRecord[] {
  const rows: OrderRecord[] = []

  for (let i = 0; i < 36; i++) {
    const [name, email, customerType] = names[i % names.length]!
    const status = statuses[i % statuses.length]!
    const paymentStatus = payments[i % payments.length]!
    const dayOffset = i * 36 * 60 * 60 * 1000
    const createdAt = new Date(Date.now() - dayOffset).toISOString()
    const itemCount = (i % 4) + 1
    const items = Array.from({ length: itemCount }, (_, j) => {
      const product = DEMO_CATALOG[(i + j) % DEMO_CATALOG.length]!
      return {
        quantity: 1,
        name: product.name,
        price: product.price,
        sku: product.sku,
        productId: product.id,
      }
    })
    const totalAmount = items.reduce((sum, item) => sum + item.price * item.quantity, 0)
    const archivedAt = i === 34 || i === 35 ? createdAt : null
 const auth = customerAuthByEmail[email]

 rows.push({
      id: `ord_${1001 + i}`,
      displayId: 1001 + i,
      customerName: name,
      customerEmail: email,
      customerType,
      status,
      paymentStatus,
      currencyCode: "usd",
      totalAmount,
      itemCount,
      items,
      shippingLabel: carriers[i % carriers.length]!,
      createdAt,
      updatedAt: createdAt,
      archivedAt,
 hasPendingCancellationRequest: i === 5,
 customer: auth ?? null,
      trackingNumber: status === "shipped" || status === "delivered" ? `TRK${1001 + i}` : null,
      cargoCompany: carriers[i % carriers.length]!,
    })
  }

  rows.push({
    id: "ord_guest_checkout_1",
    displayId: 1099,
    customerName: "Guest customer",
    customerEmail: "",
    customerType: "individual",
    status: "processing",
    paymentStatus: "captured",
    currencyCode: "usd",
    totalAmount: DEMO_CATALOG[0].price,
    itemCount: 1,
    items: [{ quantity: 1, name: DEMO_CATALOG[0].name, price: DEMO_CATALOG[0].price, sku: DEMO_CATALOG[0].sku, productId: DEMO_CATALOG[0].id }],
    shippingLabel: "Domestic",
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
 updatedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
 customer: { phone: "+1 555 000 1122" },
 })

  return rows
}
