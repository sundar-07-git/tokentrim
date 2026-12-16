# LANDING_COPY.md

This is the copy used on the live landing page (https://tokentrim-rose.vercel.app).

## Hero

**Headline (4 words):** Your LLM bill, trimmed.

**Subheadline (23 words):** Find out which cheaper model, cache, batch and routing moves would cut your LLM API bill. Free, no login, priced from official pages.

## Primary CTA

**Trim my bill**, secondary link: **See how we calculate**.

## Social proof block (MOCKED: placeholder text for this assignment, not real customers)

> "We moved our ticket-tagging job to a small model and turned on batch. The report showed us the order of the levers, so we trusted the number." (MOCKED) — Example CTO, 15-person SaaS (not a real customer)

Replace this block with real quotes from CUSTOMER_CONVERSATIONS.md only if those people agree to be quoted. The live page does not show the mocked quote.

## FAQ (shown on the live page)

**Is my data stored?** Your workload lines (models, volumes, token sizes) are stored under a random link id so the share page works. Your email, company and role are stored separately and only if you submit the save form; they never appear on the public page. If you use the plain-English box, your description is sent to Google's Gemini API to extract the fields and we do not store the text. For rate limiting we keep a salted hash of your IP, not the IP itself.

**How accurate is this?** It is an estimate. Prices come from each provider's official page (checked 2026-12-16) and the maths is deterministic code you can read. The quality tiers that decide which cheaper model is acceptable are our own judgement, so test a recommended model on your own data before you switch.

**Why is AI only used for the plain-English box?** Costs and recommendations must be checkable, so no AI touches them. The AI only turns your description into form fields, marks what it guessed, and you review and edit everything before anything is calculated. If it fails, the manual form works the same.

**What if I am already efficient?** We say so. If the setup is already efficient or the saving is under $50 a month, the report tells you honestly and offers a price-drop alert instead of a sales call.

**Where does the 20% Meterline discount come from?** We assume a flat 20% off list price for committed capacity so you can see what it adds on top of the other levers. A real quote depends on your volume and terms.

## Other copy

- Badge: Free · no login · takes 2 minutes
- Share button: Share this report
- Low-savings message: tells the user honestly that there is little to save and offers "tell me when prices drop for my stack".
