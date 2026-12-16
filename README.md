# Tokentrim

Tokentrim is a free LLM cost optimizer for Meterline. Describe your LLM workload by hand or in plain English, and it shows which cheaper model, caching, batching and routing moves cut the bill, with every price taken from a provider's official page. The arithmetic is deterministic code, and the report has a public share link.

**Live site:** https://tokentrim-rose.vercel.app
**Demo video:** _TODO: add the video link_

## Screenshots

| Home | Report (desktop) | Report (mobile) |
|---|---|---|
| ![Home](docs/screenshots/home-desktop.png) | ![Report](docs/screenshots/report-desktop.png) | ![Mobile report](docs/screenshots/report-mobile.png) |

## Quick start

```bash
git clone https://github.com/sundar-07-git/tokentrim.git
cd tokentrim
npm ci
cp .env.example .env.local   # fill in your own keys; every one is optional locally
npm run dev                  # http://localhost:3000
npm test                     # 21 tests
npm run lint && npm run typecheck
```

Without keys the app still runs: reports are stored in a temp file, the AI intake falls back to the manual form, and emails are skipped. To use a real database, run `supabase/schema.sql` once in the Supabase SQL editor.

Environment variables are listed in `.env.example`. Secrets are never committed and never sent to the browser.

## What is in the repo

| File | Purpose |
|---|---|
| ARCHITECTURE.md | Diagram, data flow, stack, cost bounds, what changes at 10k reports/day |
| PRICING_SOURCES.md | Every price, official URL, date checked |
| MODEL_TIERS.md | Quality tiers per task type, with caveats |
| PROMPTS.md | The intake prompt, schema and why |
| TESTS.md | What the 21 tests prove |
| GTM.md, UNIT_ECONOMICS.md | Go-to-market plan and cost model |
| BUILD_LOG.md, RETRO.md | Daily log and retrospective |
| CUSTOMER_CONVERSATIONS.md | Notes from three real conversations |
| LANDING_COPY.md, METRICS.md | Landing page copy and the metrics plan |

## Decisions

1. **Deterministic engine, LLM only for intake.** Cost numbers must be checkable, so the model only turns words into a form the user reviews. Trade-off: less magic, more form fields.
2. **Fixed lever order (downgrade, routing, caching, batch, commit).** Each lever works on the result of the one before so nothing is counted twice, and a lever is applied only if it lowers cost. Trade-off: the order is a choice, and another order would split savings differently.
3. **Store only the lines, recompute the report on every view.** Public pages always use current prices and cannot leak email or company. Trade-off: an old shared link can change its numbers when prices change.
4. **Postgres counters for rate limits and the spend cap.** One fewer service and an atomic fixed window. Trade-off: a write hotspot at high volume and a fixed window is bursty; see ARCHITECTURE.md.
5. **Quality tiers are our judgement, in five classes.** Honest and simple, but not benchmarked per model. Trade-off: recommendations can be wrong for your workload, so the report says to test on your own data.

## Lighthouse (mobile)

Run on the deployed URL (https://tokentrim-rose.vercel.app) with PageSpeed Insights on 2026-12-16, mobile.

| Performance | Accessibility | Best Practices | SEO |
|---|---|---|---|
| 100 | 100 | 100 | 100 |

An earlier local run against a production build gave 90 / 100 / 100 for the home page and 89 / 100 / 100 for a report page. The report page was not run on the deployed URL; re-check it before submitting.

## Known limitations

- Prices come from list pages, were checked on 2026-12-16 and change often; re-verify before relying on a number.
- Recommendations pick the cheapest list price that meets the quality tier.
- On Resend's free sandbox sender, email can only be delivered to the account owner until a sending domain is verified.

Built for the Credex "Web Development Intern" take-home.
