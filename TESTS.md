# TESTS.md

Run with `npm test` (Vitest). CI (`.github/workflows/ci.yml`) runs lint, type-check and tests on every push. 22 tests, no network, no database.

## Engine (`tests/engine.test.ts`, 12 tests)

| Test | What it proves |
|---|---|
| computes current monthly cost from list prices (hand-calculated) | Base cost matches a calculation done by hand from the catalogue |
| prices cached prefixes with each provider's real cache rates | Provider-specific cache read and write prices, including Anthropic's write fee and Google's storage fee |
| never counts caching savings below the minimum cacheable prefix | Short prefixes get no fake caching savings |
| enabling a lever can never raise the cost | A lever is applied only if it lowers cost (storage fees can outweigh caching) |
| applies the 50% batch rate to the batchable share, and none where no batch price exists | Batch lever correctness; DeepSeek gets none |
| downgrade picks the cheapest model whose tier meets the requirement | Tier rule |
| "must stay frontier" never drops below tier 3 and never routes to a small model | Quality floor is respected |
| **does not double count**: lever savings sum exactly to the total and caching is priced on the kept model | The required no-double-count test |
| is honest when the setup is already efficient | Only the flat commit discount remains, flagged as already efficient |
| flags a swap it will not make when the current model is below the requested tier | No silent upgrades |
| pluralises the tier gap in trade-off text, above and below | "1 tier" and "2 tiers" read correctly in both directions |
| rejects unknown model ids | Unknown ids cannot be priced |

## LLM output validation (`tests/intake.test.ts`, 10 tests)

| Test | What it proves |
|---|---|
| accepts a well-formed LLM answer and keeps the inferred markers | Happy path |
| blanks an unknown model id and marks it inferred | The LLM cannot invent a model |
| 5 bad-output cases: percentage instead of fraction, negative tokens, numbers as strings, unknown task, unknown inferred field | Each is rejected rather than passed to the engine |
| rejects an empty or oversized lines array and non-objects | Shape limits |
| extracts JSON even when the model wraps it in code fences | Tolerant parsing |
| keeps the prompt in sync with the model catalogue | Prompt lists every catalogue id |

## Not covered by automated tests

Rate limiting and the daily spend cap (need a real database), the Gemini call, email delivery and the Open Graph image were checked by hand only; see BUILD_LOG.md for what was actually verified.
