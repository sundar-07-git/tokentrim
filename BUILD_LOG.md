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

**Hours worked:** 3

**Shipped today:** Read engine.ts and engine.test.ts all the way through. Ran npm test, all 21 passed. Found a small bug in the trade-off text: when an option was two tiers below our pick it said "2 tier below" instead of "2 tiers below". Fixed it, added a test for singular and plural in both directions (22 tests now, and I checked the new test fails on the old code). Commit message is "fix: pluralise 'tiers below' in option trade-off text".

**Learned:** The engine applies the levers in a fixed order and each saving is cost before minus cost after, so nothing gets counted twice. That is why the test checks the lever savings add up exactly to the total. I also saw the tier text is built from small pieces, so it is easy to fix one branch and forget the other.

**Stuck on:** Could not push. The GitHub login in the place I worked was not valid, so the commit is saved as a patch and I still have to apply it to my repo and push. (Later the same day, Claude redid the fix and test in a new session and pushed it.)

**Tomorrow:** Write RETRO.md in my own words and record the demo video.

## Day 3 — 2026-12-18

**Hours worked:** 3

**Shipped today:** First draft of RETRO.md. Answers 1 and 3 are drafted from the real bugs (the Supabase key line break and the "GPT-4-class" intake mistake). Answers 2 and 4 are partly drafted and still have bracketed parts I have to fill in myself. Answer 5, the self-ratings, is not done.

**Learned:** A prompt can only use what it shows the model. My model list had no rank on it, so "GPT-4-class" went to the smallest model. Also, a fail-closed safeguard hides the real error unless the message says what actually failed.

**Stuck on:** Question 2 and the second half of question 4. I need a decision I really reversed, and I have to be exact about what I reviewed myself versus what Claude wrote.

**Tomorrow:** Finish RETRO.md in my own words (fill in the brackets and the ratings). Record the demo video and add the link to the README.

## Day 4 — 2026-12-19

**Hours worked:** 0

**Shipped today:** Nothing. I was not well today, so I did no work.

**Learned:** Nothing new today.

**Stuck on:** My health. I lost the day.

**Tomorrow:** Rest, then do the most important remaining work.

## Day 5 — 2026-12-20

**Hours worked:** 0

**Shipped today:** Nothing. I was not well today, so I did no work.

**Learned:** Nothing new today.

**Stuck on:** My health. I lost the day.

**Tomorrow:** Rest, then do the most important remaining work.

## Day 6 — 2026-12-21

**Hours worked:** 4

**Shipped today:** Filled in the build log for Day 4 and Day 5 (committed as docs: build log days 4 and 5). Found a duplicate line in the intake route that can never run; not fixed yet.

**Learned:** Reading the code closely finds dead code that tests don't catch.

**Stuck on:** My health was not good for the last few days, so I lost time.

**Tomorrow:** Remove the duplicate line, finish RETRO.md and the demo video, and submit the form.
