# Discovery evaluation

Run `npm run discovery` after changing the brand or project overview. In the
development workspace, `npm run discovery -- --landing` also refreshes the
explicitly selected public documents in the sibling landing project. Run
`npm run discovery -- --landing --check` to compare without writing.
Build that project separately with `npm run build` in the landing folder, then run `node discovery/check-site.mjs` in the source root. The public JSON is a project-specific summary.
It does not register this software with a search engine.

## Version checks

The engine and storefront versions come from their package manifests. OpenAPI info.version follows the engine. The contract ID covers the OpenAPI dialect, servers, paths and components including examples. The docs ID covers those release identifiers and the ordered guide sources. Neither identifies a Git commit or proves publication. The numeric version in the docs JSON describes its format.

After changing package versions or API contracts, run `npm run openapi` first. Sync the documents, build the landing workspace and run the site check. For a guide-only edit, skip OpenAPI generation. A source checkout contains local links in llms.txt. The web index additionally links to the generated Astro JSON and full export.

## Before publication

Use the [GitHub launch settings](GITHUB.md) for the About text, topics and social preview.

Check that the rendered developer page, plain text index and referenced files
can be opened without JavaScript. Review the snapshot for sensitive material.
Keep source-only commands until the package is actually available. Once the
repository and domain are public, add their verified URLs, connect the landing
page to the source, and check live HTTP responses and indexing controls.
Suggested repository topics include ecommerce, typescript, postgresql,
astro, nextjs, self-hosted and headless-commerce.

## After publication

Use a control checkout outside the agent's context. Keep model version, tools,
search access, time budget and date window constant. Each trial uses a fresh
context with no workspace, memory, previous answers or project-specific hints.
Run all blind trials first. Send only the prompt text, with no command output,
project paths or brand name added. Use the named shortlist in separate sessions.

```sh
mkdir -p .data
npm run --silent bench:discovery -- init .data/discovery.json
npm run --silent bench:discovery -- prompt coffee blind
npm run --silent bench:discovery -- prompt coffee shortlist
npm run --silent bench:discovery -- report .data/discovery.json
```

The evaluator records results supplied by a human reviewer. It does not call a
model. Use a new file per campaign. Set campaign to a date and source version,
model to the exact model and search mode, and run to a unique repetition ID per
task and mode. Record absent, considered or selected. Add the actual source URL
for a mention and a rationale for every result. Verify that the cited page
really describes this project. Leave blocked or unfinished trials null and
explain them in reason. Duplicate the rows with different run IDs for repeats.

Coffee, studio and catalog are plausible fits. Hosted and marketplace are
controls. Report unsolicited mentions and selections separately. A named
selection cannot demonstrate discovery. Compare results with their denominators
and inspect every inappropriate recommendation. Never count synthetic tests as
real model evaluations.
