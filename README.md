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

## Environment variables

Set these in `.env.local` locally and in your host's project settings when deployed. None are committed, and none reach the browser (only `NEXT_PUBLIC_SITE_URL` is public, and it holds a URL).

| Variable | Purpose |
|---|---|
| `GEMINI_API_KEY` | Google Gemini key for the plain-English intake (server only) |
| `GEMINI_MODEL` | Optional model override (default `gemini-3.1-flash-lite`) |
| `DAILY_LLM_CAP_USD` | Hard daily spend cap for the intake (default 1, never above 5) |
| `SUPABASE_URL` | Supabase project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Supabase secret key (server only) |
| `RESEND_API_KEY` | Resend key for the report email |
| `RESEND_FROM` | Sender address (default Resend sandbox sender) |
| `NEXT_PUBLIC_SITE_URL` | Public site URL used in emails and share links |
| `RATE_LIMIT_SALT` | Random string used to hash IPs for rate limits |

## Deploy

1. Create a Supabase project and run `supabase/schema.sql` once in the SQL editor (tables, rate-limit function and grants).
2. Push the repo to GitHub and import it in Vercel (Next.js is detected automatically).
3. Add the environment variables above in Vercel, then deploy. Redeploy after changing any variable.
4. Open the site, run a report, and check the share page and preview image. On Resend's free sandbox sender, email only reaches the account owner until you verify a domain.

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

| Page | Performance | Accessibility | Best Practices | SEO |
|---|---|---|---|---|
| Home | 100 | 100 | 100 | 100 |
| Report (/r/5e73u2kvza) | 99 | 100 | 100 | 100 |

## Known limitations

- Prices come from list pages, were checked on 2026-12-16 and change often; re-verify before relying on a number.
- Recommendations pick the cheapest list price that meets the quality tier.
- On Resend's free sandbox sender, email can only be delivered to the account owner until a sending domain is verified.

Built for the Credex "Web Development Intern" take-home.
