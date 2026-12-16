# PRICING_SOURCES.md

Every price the engine uses, in US dollars per 1M tokens, with the official page and the date it was checked (2026-12-16). The list is generated from `src/lib/models.ts`. Prices change often: re-check each link before relying on a number.

## OpenAI

- GPT-6.3 Astra: input $8 / output $40 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
  - Prompt caching: read $0.4 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
  - Batch: input $4 / output $20 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
- GPT-6.2 Sol: input $2 / output $10 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
  - Prompt caching: read $0.1 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
  - Batch: input $1 / output $5 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
- GPT-6.1 Terra: input $1 / output $5 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
  - Prompt caching: read $0.05 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
  - Batch: input $0.5 / output $2.5 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
- GPT-6 Luna: input $0.1 / output $0.5 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
  - Prompt caching: read $0.01 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16
  - Batch: input $0.05 / output $0.25 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-16

## Anthropic

- Claude Fable 5.2: input $8 / output $40 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
  - Prompt caching: write $10 / read $0.2 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
  - Batch: input $4 / output $20 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
- Claude Opus 5.5: input $4 / output $20 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
  - Prompt caching: write $5 / read $0.2 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
  - Batch: input $2 / output $10 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
- Claude Sonnet 5.5: input $2 / output $10 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
  - Prompt caching: write $2.5 / read $0.1 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
  - Batch: input $1 / output $5 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
- Claude Haiku 5.5: input $0.1 / output $0.5 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
  - Prompt caching: write $0.125 / read $0.01 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
  - Batch: input $0.05 / output $0.25 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
  - Note: Price shown is for prompts up to 100k tokens.
- Claude Opus 4.1 (legacy): input $15 / output $75 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
  - Prompt caching: write $18.75 / read $1.5 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
  - Batch: input $7.5 / output $37.5 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
- Claude Sonnet 4.5 (legacy): input $3 / output $15 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
  - Prompt caching: write $3.75 / read $0.3 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
  - Batch: input $1.5 / output $7.5 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
- Claude Haiku 4.5 (legacy): input $1 / output $5 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
  - Prompt caching: write $1.25 / read $0.1 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16
  - Batch: input $0.5 / output $2.5 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-16

## Google

- Gemini 3.1 Pro (preview): input $2 / output $12 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
  - Prompt caching: read $0.2 per 1M tokens (+ storage $4.5 per 1M tokens per hour) — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
  - Batch: input $1 / output $6 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
  - Note: Price shown is for prompts up to 200k tokens.
- Gemini 3.5 Flash: input $1.5 / output $9 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
  - Prompt caching: read $0.15 per 1M tokens (+ storage $1 per 1M tokens per hour) — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
  - Batch: input $0.75 / output $4.5 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
- Gemini 3.1 Flash-Lite: input $0.25 / output $1.5 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
  - Prompt caching: read $0.025 per 1M tokens (+ storage $1 per 1M tokens per hour) — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
  - Batch: input $0.125 / output $0.75 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
- Gemini 2.5 Pro: input $1.25 / output $10 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
  - Prompt caching: read $0.125 per 1M tokens (+ storage $4.5 per 1M tokens per hour) — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
  - Batch: input $0.625 / output $5 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
  - Note: Price shown is for prompts up to 200k tokens.
- Gemini 2.5 Flash: input $0.3 / output $2.5 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
  - Prompt caching: read $0.03 per 1M tokens (+ storage $1 per 1M tokens per hour) — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
  - Batch: input $0.15 / output $1.25 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
- Gemini 2.5 Flash-Lite: input $0.1 / output $0.4 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
  - Prompt caching: read $0.01 per 1M tokens (+ storage $1 per 1M tokens per hour) — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16
  - Batch: input $0.05 / output $0.2 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-16

## Mistral

- Mistral Large 4: input $0.7 / output $2.1 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-16
  - Prompt caching: read $0.07 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-16
  - Batch: input $0.35 / output $1.05 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-16
- Magistral Medium: input $2 / output $5 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-16
  - Batch: input $1 / output $2.5 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-16
  - Note: Mistral lists no Medium model; Magistral Medium is the closest mid-tier entry.
- Mistral Small 4: input $0.15 / output $0.6 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-16
  - Batch: input $0.075 / output $0.3 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-16
- Ministral 3 (3B): input $0.1 / output $0.1 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-16
  - Batch: input $0.05 / output $0.05 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-16

## DeepSeek

- DeepSeek V4 Pro: input $1.32 / output $3.96 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-16
  - Prompt caching: read $0.044 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-16
  - Note: Peak-hour price. Off-peak hours are billed at half.
- DeepSeek V4.1 Flash: input $0.3 / output $1.2 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-16
  - Prompt caching: read $0.006 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-16
  - Note: Peak-hour price. Off-peak hours are billed at half.

## Groq (open-weight)

- gpt-oss-120b on Groq: input $0.33 / output $0.71 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-16
  - Prompt caching: read $0.165 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-16
  - Batch: input $0.165 / output $0.355 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-16
- gpt-oss-20b on Groq: input $0.17 / output $0.36 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-16
  - Prompt caching: read $0.085 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-16
  - Batch: input $0.085 / output $0.18 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-16

## Known gaps and caveats

- Several price pages were read through a fetch tool that sometimes returned a stored copy of the page, so some figures may lag the live page. **Re-verify every link before relying on a number.**
- DeepSeek is listed at peak-hour prices; off-peak is cheaper, and DeepSeek has no batch API, so the batch lever is never applied to it.
- Groq is listed with two open-weight models only. Its Llama models are priced by contacting sales, so they are not included. DeepSeek also has only two models, so it has no separate mid-tier entry.
- Mistral's batch price comes from the general 50% batch statement on mistral.ai/pricing, not a per-model row.
- Anthropic prompt caching bills a cache-write fee and Google bills cache storage per hour; the engine charges both. We do not claim Anthropic batch and cache discounts stack.
- Long-context surcharges (for example prompts over 200k tokens) are not modelled; the price shown is the standard tier.
- Meterline's committed-capacity discount is not a price on any page: it is the flat 20% the brief tells us to assume.
