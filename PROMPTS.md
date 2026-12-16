# PROMPTS.md

The only AI feature is the plain-English intake (`POST /api/intake`). Everything that touches money is deterministic code (`src/lib/engine.ts`); the LLM never computes or recommends a cost.

## Model and call

- Model: Gemini `gemini-3.1-flash-lite` (set by `GEMINI_MODEL`; the older 2.5 Flash-Lite returned 404 for our new key), chosen because it is cheap and supports structured JSON output.
- Called with `responseMimeType: application/json` and a `responseSchema` (below), temperature 0, `maxOutputTokens` 1500, 12 second timeout.
- The reply is parsed, then validated again in code with Zod (`parseIntake` in `src/lib/intake.ts`). The schema sent to Gemini is a hint; the Zod check is the real gate.

## System prompt (verbatim source: `INTAKE_SYSTEM_PROMPT`)

```
You convert a plain-English description of an LLM workload into structured JSON.

Rules:
- Output only JSON matching the schema. No prose.
- One line per distinct workload (for example "support bot" and "nightly tagging job" are two lines).
- modelId must be exactly one of the supported ids below. Map vague names to the closest one (for example "GPT-4-class" -> the OpenAI flagship, "Claude" with no version -> the Anthropic mid-tier). If the user names no model, pick the provider's mid-tier if a provider is named, otherwise use "".
- task is one of: chat, classification, summarisation, code, rag, agentic.
- quality is one of: frontier, good, cheapest. Use "good" unless the user clearly wants top quality ("frontier") or says cost matters most ("cheapest").
- requestsPerMonth: monthly request count. Convert per-day or per-hour rates to per month (30 days).
- inputTokens / outputTokens: average tokens per request. If the user gives words, use 1 word = 1.33 tokens. If not given, estimate from the task and put the field name in "inferred".
- prefixShare: fraction (0 to 1, never a percentage) of input that is a repeated system prompt or shared context. "long system prompt" without a number: use 0.5 and mark inferred.
- batchShare: fraction (0 to 1) of requests that can wait up to 24 hours. Overnight, nightly or offline jobs: 1. Interactive traffic: 0.
- inferred: list every field you guessed instead of reading from the description. Be honest; when unsure, include the field.
- Never invent extra lines. Never output numbers as strings.

Supported modelIds:
- <one line per catalogue model: id (provider, name, rank)> where rank is flagship, mid, small or other
```

The model list is generated from the catalogue at runtime, and a test (`keeps the prompt in sync with the model catalogue`) fails if a model id is missing from the prompt.

## Response schema

An OpenAPI-subset object `{ lines: [ { label, modelId, requestsPerMonth, inputTokens, outputTokens, task, quality, prefixShare, batchShare, inferred[] } ] }` with `task` and `quality` as enums and every field required. See `INTAKE_RESPONSE_SCHEMA`.

## Why it is written this way

- **Fractions, not percentages.** Percent values were the most likely silent failure ("40" instead of 0.4). The prompt says so, and the Zod bounds (0 to 1) reject it anyway.
- **An `inferred` list.** The user must see what the model guessed. The form marks those fields with a "guessed" badge and nothing is calculated until the user reviews and edits.
- **Closed model list.** An unknown id is blanked and marked inferred rather than trusted, so the LLM can never invent a price.
- **Abuse limits.** Input is capped at 1,500 characters, each IP gets 8 calls per hour, and a hard daily spend cap reserves a worst-case cost before every call, so a visitor cannot run up more than the cap (default $1, never above $5 per day).
- **Failure never blocks.** Any error (no key, cap reached, timeout, bad JSON, failed validation) returns `{ ok: false, fallback: true }` and the manual form stays usable.

## What did not work / known weaknesses

- Not yet verified against the live Gemini API at the time of writing this file: update this section with real failures after testing on the deployed site.
- Estimated token counts for descriptions with no numbers are rough by nature; that is why they are flagged and editable.

## What went wrong in live testing (2026-12-16)

- First real call on the deployed site: "GPT-4-class" was mapped to the **smallest** OpenAI model, not the flagship the prompt asked for. The model list in the prompt did not say which entry was the flagship. Fix: each model line now carries its rank (flagship, mid, small, other). The value was already marked "guessed" and editable, so a wrong guess shows up in review; re-test after deploy and record the result here.
- Earlier the call returned 404 because `gemini-2.5-flash-lite` is not available to new keys; the app now uses `gemini-3.1-flash-lite`.
