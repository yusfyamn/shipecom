# Filter orders by units

Show orders containing at least a given number of units. Make the filter shareable and keep badges, pagination and revenue consistent with the matching orders.

## Agent prompt

```text
Read AGENTS.md and docs/recipes/orders.md. Add a minUnits URL filter to the orders list. Count total item quantities per order before pagination. Reuse the same predicate for matching counts and summaries. Preserve status, search and sorting. Add parser and isolated database tests including a two-line order with quantities 2 and 1. Do not change order transitions or payment logic. Report actual checks.
```

## Define the URL

Use `/orders?minUnits=3`. Accept a positive safe integer in decimal digits. Treat missing, zero, negative, fractional and malformed values as no filter. Omit the parameter when clearing it.

In `src/features/orders/filters.ts`, extend the parsed filter type, defaults, parser and URL builder. Reset to page one when the threshold changes. Keep search, sort and other active filters. Pass the normalized value through `src/features/orders/page-data.ts` into `OrdersPageQuery`.

## Count units once

In `src/server/db/orders-store.ts`, add a parameterized condition to `ordersWhere` only when the filter is set. The following illustrates the predicate inside the query builder.

```ts
sql`(select coalesce(sum(${orderItems.quantity}), 0)
     from ${orderItems}
     where ${orderItems.orderId} = ${orders.id}) >= ${minUnits}`
```

A join can duplicate an order and inflate revenue. Filtering rows after pagination can leave an empty first page. Verify that the list, count and filtered summaries share the condition. Keep global counters global.

## Connect the controls

Follow the existing list behavior in `src/components/admin/orders-list/use-orders-list-controller.ts`. Add the numeric input to the filter menu, its label to `src/features/orders/copy.ts` and a removable chip in `src/components/admin/orders-list/orders-filter-chips.ts`. Check the mobile layout and browser back button.

## Verify the result

Add URL round-trip cases in `tests/filters.test.ts`. Use an isolated PostgreSQL fixture for the database checks. Run the integration suite only with the local test database configured as described in `CONTRIBUTING.md`.

```sh
npm run test:unit
npm test
npm run verify
```

| Order quantities | Minimum | Expected |
| --- | --- | --- |
| 2 and 1 | 3 | One order, revenue counted once |
| 2 and 1 | 4 | Hidden |
| 5 | 4 | One order |
| 1 | invalid | Same as no filter |

Reload a copied URL with another status filter active. The matching count and totals must survive refresh. Clear only the units chip and confirm the status stays selected.
