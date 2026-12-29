# Store API

Build a storefront against `/api/store`. Browse the catalog, refresh prices, start checkout and manage customer accounts. Admin edits use separate Next.js Server Actions.

## First request

Start the local demo with `npm run dev:agent`. Use the printed panel origin if the launcher selected a different port. This read-only request returns one product.

```sh
curl -sS 'http://127.0.0.1:3000/api/store/products?limit=1'
```

In the bundled Astro storefront, use relative URLs. Astro forwards browser requests to the engine and keeps cookies on the storefront origin. Server-rendered code uses `API_BASE_URL`.

```js
const response = await fetch('/api/store/products?limit=1')
if (!response.ok) throw new Error(await response.text())
const { items } = await response.json()
const variant = items[0]?.variants.find(v => v.inventory_quantity > 0)
if (variant) console.log(variant.id, variant.prices[0])
```

## Endpoint reference

Paths below are relative to `/api/store`. Download the [OpenAPI 3.1 contract](openapi.json) and set the server to your store origin plus that prefix. The documentation host does not run a store.

## From catalog to checkout

### Check a variant price

Run this in the browser console on the local storefront. It reads the first page, chooses an in-stock variant and requests its current price. It never places an order or reserves stock. For an actual product page, use the variant selected by the shopper.

```js
async function checkPrice() {
  const catalog = await fetch('/api/store/products?limit=12')
  if (!catalog.ok) throw new Error(`Catalog HTTP ${catalog.status}`)
  const { items } = await catalog.json()
  const variant = items.flatMap(item => item.variants)
    .find(item => item.inventory_quantity > 0)
  if (!variant) return 'No in-stock variant on this page.'

  const response = await fetch('/api/store/cart/reprice', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ variantIds: [variant.id] })
  })
  if (!response.ok) throw new Error(`Reprice HTTP ${response.status}`)
  const { prices } = await response.json()
  const price = prices[variant.id]
  if (!price) return 'Variant unavailable. Refresh the catalog.'
  return { variantId: variant.id, productId: price.productId, amountMinor: price.priceAmount }
}
console.log(await checkPrice())
```

The sample responses use fictional IDs. A result of 4800 means $48.00 for a USD store. A quote can change before checkout.

### Start a checkout

1. Read `GET /products` or `GET /products/{handle}`. Display options using `variant.options[].option.title` and `variant.options[].value`. Send the selected **variant ID**, never the SKU.
2. Send `variantIds` to `POST /cart/reprice`. The response maps each available ID to `priceAmount` and `productId`. Money is in integer minor units. For USD, 4800 means $48.00.
3. To preview a discount, send `code` and `lines` to `POST /promotions`. Check `rejectedCode` even on HTTP 200.
4. For guests, include an email and a name in `shippingAddress`. A signed-in session can supply these values. Send `items`, `shippingAddress` and an optional `promoCode` to `POST /checkout`. The engine calculates prices, discounts and shipping, checks stock and creates a payment session. The response includes `orderId`, `displayId`, `totalAmount`, `url` and `reason`.

> **Order creation has side effects.** Do not retry checkout blindly after a timeout. Check the order in the panel first. A payment URL or browser redirect does not confirm payment.

Without `STRIPE_SECRET_KEY`, checkout returns HTTP 400 before creating an order. The included integration requests card payments. In the [deployment guide](DEPLOYMENT.md), Stripe sends signed events to `/api/store/stripe/webhook` on the public storefront. Astro forwards the original body and signature to the engine for verification. Only a paid checkout session with matching order details can capture payment.

## Customer sessions

Registration and login set an HttpOnly `shipecom_customer` cookie. Use same-origin requests. Never put admin credentials or Stripe secrets in storefront scripts. Guest requests to `GET /auth/me` return `{ "customer": null }`. Saved addresses and order history require a signed-in customer.

Account writes use snake_case names such as `first_name`. Checkout uses camelCase fields such as `shippingAddress.firstName`. For address updates, resend both names, street and city.

## Error handling

- **400** — Read `error` and correct the request or payment configuration.
- **401** — Check credentials or ask the customer to sign in again.
- **404** — A missing product returns `{ "product": null }`. A missing category returns `{ "category": null }`. Unknown collections return HTTP 200 with a null title.
- **409** — The email is already registered.
- **429** — Wait for the number of seconds in `Retry-After` before retrying.
- **500** — Check server logs. Never assume a write failed solely because the response was lost.

## Working with an agent

Start with `docs/openapi.json` and the route under `src/app/api/store/`. Follow the implementation into `src/server/db/storefront/`. Check `theme/src/lib/api.ts`, `theme/src/lib/contracts.ts` and `theme/src/lib/types.ts` before changing response shapes.

Keep variant IDs stable when renaming options. Product metadata stores up to eight option columns and 100 combinations per product. Preserve server-side pricing and stock reservations.

In the source repository, update `discovery/openapi.mjs` and the affected tests. Install dependencies in both packages, regenerate with `npm run openapi`, then run `npm run test:discovery`. With the demo running, use `npm run smoke -- --session` for read-only checks. Use a separate checkout and isolated test database for payment and stock tests.
