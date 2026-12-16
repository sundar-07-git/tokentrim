# ARCHITECTURE.md

## Diagram

```mermaid
flowchart LR
  U[Visitor browser] -->|plain English| I[/api/intake/]
  I -->|rate limit + daily spend cap| G[(Supabase counters)]
  I -->|structured JSON request| L[Gemini]
  L --> I
  I -->|Zod validation, else fallback| U
  U -->|reviewed lines| R[/api/report/]
  R -->|lines only| D[(Supabase reports)]
  R -->|id| U
  U --> P[/r/id page/]
  P -->|load lines, recompute| E[Deterministic engine]
  E --> P
  P --> O[Open Graph image]
  U -->|email, role, spend band| LD[/api/lead/]
  LD --> LT[(Supabase leads)]
  LD --> M[Resend email with report link]
```

## Data flow

1. The visitor fills the form or describes the workload in words. The form state is kept in `localStorage`.
2. `/api/intake` (optional path) checks a per-IP limit and reserves budget against the daily spend cap, then asks Gemini for JSON. The answer is validated in code. On any failure the manual form remains.
3. The user reviews and edits every value, then the browser posts the lines to `/api/report`. Only the **lines** are stored, under a random 10-character id.
4. `/r/[id]` loads the lines and recomputes the report with the deterministic engine on every request, so public pages always use the current price catalogue.
5. Email and company are saved in a separate `leads` table and never appear on the public page or in the share image.
6. `/r/[id]/opengraph-image` and the Twitter image render the headline saving with `next/og`.

## Why this stack

- **Next.js on Vercel**: one repo holds pages, route handlers and the image generator; free tier deploys from Git.
- **TypeScript + Zod**: the same schema validates form input, LLM output and API bodies.
- **Supabase (Postgres)**: a real backend with a free tier. All access is server side with the secret key; row-level security is on with no policies, so the public key can read nothing.
- **Postgres counters, not Redis**: an atomic SQL function (`bump_counter`) gives fixed-window rate limits and the spend cap without another service.
- **Gemini Flash-Lite**: very cheap structured output for a task that only extracts numbers from text.
- **Resend**: simple transactional email API.
- **Engine as pure functions**: no I/O, so it is fully unit-testable and cannot be influenced by an LLM.

## Cost and latency bounds

- Intake call: one LLM request, about 1.3k input tokens and at most 1,500 output tokens, about a tenth of a cent. Latency is bounded by a 12 second timeout, then the form fallback.
- Abuse: 1,500-character input cap, 8 intake calls per IP per hour, 30 reports per hour, 5 lead submissions per hour. The daily cap reserves a worst-case cost before each call, defaults to $1 and cannot exceed $5. If the counter store is unreachable the cap **fails closed** (no LLM call).
- Report page: one database read plus pure arithmetic over at most 8 lines; no LLM call.

## What changes at 10,000 reports per day

- Cache rendered report pages and images at the CDN (reports are immutable except for price changes) instead of recomputing per request.
- Move rate limiting to an edge store with a sliding window; the Postgres counter row becomes a write hotspot at this volume.
- Put the engine behind a versioned price catalogue so a price change can invalidate cached pages deliberately.
- Queue the lead emails and retry failures instead of sending inline.
- Add an index and retention policy on `reports` and a cleanup job; add monitoring and alerting on the daily spend cap.
- Re-evaluate the free-tier Gemini and Resend limits; both would need paid plans.
