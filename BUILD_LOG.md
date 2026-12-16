<!--
HOW TO USE THIS FILE (delete this comment before submitting):
- One entry per day for all 6 days, in exactly this format. Write each day's entry on that day, in your own words.
- Hours worked must be YOUR real hours. If you took a day off, write "0" and a one-line reason.
- Only list what you actually shipped or learned. Honest entries score higher than padded ones.
- Day 1 below has a factual starting list of what was done, with your hours and your own notes left blank. Edit it.
-->

## Day 1 — 2026-12-16

**Hours worked:** 3

**Shipped today:** Project set up with Next.js, TypeScript and Tailwind. Cost engine with five levers (downgrade, routing, caching, batch, flat 20% commit), applied in a fixed order. Model catalogue with 25 models from 6 providers. Plain-English intake with schema validation and manual-form fallback. API routes for intake, reports and leads, with per-IP rate limits and a daily LLM spend cap. Results page, share URL and generated share image. 21 tests and a CI workflow. Deployed to Vercel with Supabase and Resend. The first full pass of the documentation files.

**Learned:** Keys pasted into Vercel can have a hidden line break in them and you can't see it. Mine broke every database call, and because I made the spend cap block requests when something fails, the whole app just said rate limited. So the error message was pointing at the wrong thing. Also the Gemini model name from the docs gave a 404 with my new key.

**Stuck on:** After I deployed, every request got refused, even the very first one. It took me a while because it looked like a rate limit problem. It was actually the Supabase key I pasted into Vercel, it had a line break in it. I only found it after I added a log for the error code and read the Vercel logs. Also lost some time on the Gemini 404.

**Tomorrow:** Write RETRO.md in my own words, record the demo video and add the link to the README, and re-check the price links.

## Day 2 — 2026-12-17

**Hours worked:** 

**Shipped today:** 

**Learned:** 

**Stuck on:** 

**Tomorrow:** 

## Day 3 — 2026-12-18

**Hours worked:** 

**Shipped today:** 

**Learned:** 

**Stuck on:** 

**Tomorrow:** 

## Day 4 — 2026-12-19

**Hours worked:** 

**Shipped today:** 

**Learned:** 

**Stuck on:** 

**Tomorrow:** 

## Day 5 — 2026-12-20

**Hours worked:** 

**Shipped today:** 

**Learned:** 

**Stuck on:** 

**Tomorrow:** 

## Day 6 — 2026-12-21

**Hours worked:** 

**Shipped today:** 

**Learned:** 

**Stuck on:** 

**Tomorrow:** 
