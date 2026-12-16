<!--
HOW TO USE THIS FILE (delete this comment before submitting):
Answer all five questions in your own words, 150 to 400 words each. The notes under each question are facts from the real build you can start from.
Question 4 MUST honestly say that Claude (an AI coding assistant) wrote most of the first version of the code. Say what you reviewed, changed or rewrote yourself by the deadline, and be accurate about it.
-->

## 1. The hardest bug you hit, and how you found it

TODO. A real one you can describe: after deploying, every API call hit the rate limit even on the first request. The cause was a line break inside the Supabase secret key pasted into Vercel, which made the HTTP client reject the header; the code then "failed closed" and refused everything. It was found by adding a log line for the error code and reading the Vercel runtime logs. Write what YOU suspected and tried.

## 2. A decision you reversed during the week, and what changed your mind

TODO. Example from the build: the AI model name. TODO: describe what changed your mind in your words.

## 3. How your intake prompt evolved: show one input that broke an early version and how you fixed it

TODO. Real example: the input "GPT-4-class" was mapped to the smallest OpenAI model because the model list in the prompt did not show which one is the flagship; the fix was to label each model's tier in the list.

## 4. How you used AI coding tools

TODO. Be truthful: which tools, for what, what you did not trust them with, and one time they were wrong and you caught it.

## 5. Self-rating (1 to 10) with one sentence of reasoning each

- Discipline: TODO / 10 — 
- Code quality: TODO / 10 — 
- Design sense: TODO / 10 — 
- Problem-solving: TODO / 10 — 
- Product thinking: TODO / 10 — 
