# Make your first change with a coding agent

shipecom does not run an AI model. The repository gives your coding agent the
same starting points a contributor gets: [AGENTS.md](../AGENTS.md), examples to
follow, and commands that can prove whether a change worked.

## Try a real task: test a shareable order filter

The regression test for this task is included so you can inspect the expected
result. In your own checkout, you can ask an agent to trace the behavior and
compare its proposed test with the one in the repo.

> Read `AGENTS.md`. Trace how the orders page parses and rebuilds its status
> filter URL. Show how to test that `shipped,not-a-status,pending,shipped`
> becomes a shareable URL containing only `pending,shipped` in canonical
> order. Use the existing test suite. Do not change checkout, the database
> schema, or order status transitions. Tell me which check you ran.

The reference path:

1. The [orders page](../src/app/(panel)/orders/page.tsx) reads query parameters
   and calls the filter parser before handing the result to the
   [orders loader](../src/features/orders/queries.ts). The loader does not
   need to change for this task.
2. The [orders filters](../src/features/orders/filters.ts) normalize the input
   and build the shareable link. This is URL state, not an order mutation.
3. The [filter tests](../tests/filters.test.ts) exercise those functions directly.
   Run `npm run test:unit` after `npm ci`; no PostgreSQL or Stripe is needed.

The expected URL is `/orders?status=pending%2Cshipped`. A patch that needs a new
dependency, a database write, or a new endpoint has crossed the scope of this
task. A patch that already finds the regression test has enough evidence to
report that no behavior change is needed.

## Use the same approach on your own store

Name the behavior and its ownership boundary first. For branding and layout,
start in `theme/` and keep using the [Store API](STORE_API.md). For an admin
screen, follow the [module recipe](MODULE_RECIPE.md). For prices, stock, or
payment, include the relevant invariants from `AGENTS.md` in the task and run
the corresponding PostgreSQL tests. Report actual checks and gaps in the PR.
