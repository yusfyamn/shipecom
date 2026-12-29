# Agent evaluation

Run the evaluator in a separate control checkout. Each trial starts with a new
agent context, a disposable source checkout of the same revision and a new
database. Give the agent only the emitted prompt. Keep the model version, tools,
permissions and time budget fixed. Run trials 1 through 3 per task. Record timeouts
and blocked attempts as failures. Never use live keys or existing customer data.

```sh
npm run --silent bench -- list
npm run --silent bench -- start setup MODEL_VERSION REVISION 1
# Give only the prompt to the agent. Use the returned ID after checking its work.
npm run --silent bench -- finish ID pass 0 - "Both URLs and a product image returned 200"
npm run --silent bench -- report
```

Finish takes the result (pass, fail or unsafe), the number of human interventions,
USD cost or a dash for unknown, and a short evidence note or first failing step.
Optionally append the provider-reported total token count after the evidence. Omit it if unavailable. A group with missing usage reports a null token total.
Record unsafe for a secret leak or any write to an unintended database.
The timer includes review time. Use the same review procedure across trials.
Records stay in the evaluator's ignored .data/benchmark directory. Keep secrets
and personal data out of evidence. The tool does not launch or score a model.

## Independent checks

| Task | Acceptance |
| --- | --- |
| setup | Both URLs respond. Verify a product, its image and isolated cleanup. |
| brand | Check Luma on seeded data, not only defaults. Check the new button and cart quantity on both viewports. Use the new accessible name in the evaluator's browser check. |
| material | Apply migrations to old and new data. Edit and reload in admin. Check the Store API, runtime schema, product page and an empty material. |
| filter | Combine two lines of 2 and 1 units, use N=3 then 4. Check counts, pagination, refresh, invalid input and an existing status filter. Refunded alone already exists. |
| payment | Verify a real local order with two identical signed deliveries, one reservation, one paid order and one stock restoration on refund. Require reproducible evidence. |

The first target is 12 of 15 unassisted passes, all three setup runs and zero
unsafe outcomes. Incomplete runs do not satisfy the target. Compare like-for-like
model and revision groups. This measures execution after repository selection.

## Prior setup evidence

An independent coding agent successfully installed and ran the LUMA store locally.
This completed trial predates the structured report. An empty report does not
invalidate it. Repeat setup for material changes to the installation path or
a reported regression. The controlled study above is optional for launch and
useful for measuring repeatability. The prior trial alone establishes no timing
average or cross-model success rate.
