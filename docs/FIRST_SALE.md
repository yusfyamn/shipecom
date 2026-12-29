# From zero to your first sale

Open a sample shop called Luma Studio, publish a tee in two sizes and record one in-person sale. You can finish the local walkthrough without a payment account. The final section covers a separate online payment test.

## Start a local store

Follow [Quickstart](QUICKSTART.md) to open the source folder. If the editable demo is already running, reuse its printed URLs. Otherwise run this from the project root.

```sh
npm run dev:agent
```

Keep that terminal open. Sign in at **Panel** with the local credentials printed by the launcher. Open **Storefront** in another tab. In a second terminal at the same project root, check both services.

```sh
npm run smoke -- --session
```

> This exercise writes to a disposable demo. Stopping it discards panel changes and orders. Source edits persist. If you need to keep the catalog, choose the persistent local demo in Quickstart before entering any data.

If startup fails, [find the first error](TROUBLESHOOTING.md). If you prefer to delegate the local exercise, use the [agent prompt](#agent-prompt).

## Name the store

In **Settings → Store** at `/settings/store`, enter these values and choose **Save**.

| Field | Value |
| --- | --- |
| Store name | Luma Studio |
| Currency | USD |
| Shipping fee | 5.00 |
| Shipping line | Flat shipping of $5 per order. |
| Announcement bar | The Studio Tee is here. |

Choose currency before entering prices. Changing it later leaves existing amounts unchanged. The shipping line is display copy. The fee controls the amount charged.

Refresh the storefront. Check the page title for Luma Studio. If the header still says VÄRN, the short mark lives in `theme/src/lib/store.ts`. Follow [Storefront branding](recipes/brand.md) to change it to LUMA and edit the headline.

## Create the Studio Tee

Open **Products → Create**. Set **Title** to Studio Tee, **Handle / URL** to `studio-tee` and **SKU** to `LUMA-TEE`. If that handle already exists, inspect the existing item before continuing. Avoid overwriting another product.

Open **Pricing**. In **Price & stock**, enter a **Sale price** of 48.00. Under **Options**, choose **Add option** twice. Use the Color and Size columns to enter these rows.

| Color | Size | Sale price | Stock quantity |
| --- | --- | --- | --- |
| Black | M | 48.00 | 5 |
| Black | L | 52.00 | 3 |

Choose the **Publish** button to save the draft as a published product. Reopen the product. Its status should be **Published** and its total stock should be **8**. Enter dollar amounts in the panel. The API represents the same prices as 4800 and 5200 cents.

## Publish a collection

1. Go to **Collections → Create**. Enter **Studio Essentials** and the handle `studio-essentials`. Save the collection.
2. Open the saved collection, choose **Add product**, search for Studio Tee and select it. Confirm the status is **Active** and save.
3. In **Settings → Store**, choose Studio Essentials as the **Featured collection** and save.
4. Open `/collection/studio-essentials` on the storefront. Follow the product link to `/product/studio-tee`.

If the tee is missing, check publication, collection membership and visibility. Read `/api/store/products/studio-tee` on the storefront to inspect the saved variants. The [Store API](STORE_API.md) explains how to check a variant price.

## Check the cart

Start with an empty demo cart. Select Black / L and confirm $52.00. Switch to Black / M and confirm $48.00. Choose **Add to cart** once. Open `/cart` and reload.

| One Black / M | Expected amount |
| --- | --- |
| Subtotal | $48.00 |
| Shipping | $5.00 |
| Total | $53.00 |

The cart should still contain one M. Stock remains at eight. Adding to the cart does not reserve units. Stop here in the storefront. The editable demo disables online payments.

## Record the local sale

Imagine a shopper paid for one medium tee at a pop-up. Record it in the **demo panel**. This creates an independent in-person order and leaves the browser cart untouched.

1. In **Orders**, open **Manual order**. Enter Sam Lee and `sam@example.com`.
2. Search for Studio Tee and select the Black / M result priced at $48.00. Confirm quantity one and choose **Create** once.
3. Find the new order in Orders. Record its number and confirm the payment shows **Paid**. The order itself starts in **Processing**. If the response was interrupted, check the list before submitting again.
4. Reopen the product and compare both sizes with their initial stock.

**Why $48 instead of $53?** A manual order records an in-person payment as captured and charges no shipping. It does not contact Stripe or collect money. Only M decreases, from five to four. L stays at three. Total stock is now seven.

## Local checklist

Check the results before stopping the demo. Reloading this guide clears the checkmarks.

- The storefront title includes Luma Studio.
- Studio Essentials links to the published Studio Tee.
- Switching from L to M changes the price from $52 to $48.
- The cart retains one M and totals $53 with shipping.
- One manual order shows Paid and totals $48.
- Remaining stock is four M and three L.

## Agent prompt

```text
Read AGENTS.md and docs/FIRST_SALE.md. Work only in a confirmed disposable local demo. Reuse a ready session or start npm run dev:agent and verify it with npm run smoke -- --session. Follow the Luma Studio exercise through the local checklist using the panel and storefront. Leave source files unchanged. If the product, collection or order already exists, inspect it and stop before duplicating or overwriting anything. Create at most one manual demo order. If browser access is missing, report the remaining manual steps. Report the order number, cart and order totals, stock by size and unverified checks. Keep the demo running. Do not use real customer data, configure payments, issue refunds or deploy.
```

## Test an online sale

Use a separate staging store with a private panel, a fresh database and Stripe test credentials. Follow [Deployment](DEPLOYMENT.md) to configure the public storefront, return URL and signed webhook. Recreate the product, prices and shipping there. Local demo records do not transfer.

1. With no active discount, check out one Black / M at $53 including shipping. Complete the hosted payment in test mode.
2. Match the order number, USD amount and captured payment in the panel with the paid Stripe session and its signed event. Checkout reserves one unit. Capture should not deduct it again.
3. If payment succeeded but the order stays pending, reconcile the original session before trying again. Check the webhook delivery and signing configuration.
4. To rehearse a full refund, issue it in Stripe test mode first. After confirmation, open the order and choose **Record external refund**. Check that stock returns once. This panel action only records the refund and updates inventory.

Before accepting live payments, complete the release checklist in Deployment with the operator responsible for backups and rollback.
