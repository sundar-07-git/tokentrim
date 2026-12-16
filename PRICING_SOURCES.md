# PRICING_SOURCES.md

Every price in `src/lib/models.ts` is in US dollars per 1M tokens, copied from the provider's official pricing page on **2026-12-16**. Prices change often: re-check the links before relying on any number. "n/a" means the provider publishes no such price for that model, and the engine then does not apply that lever to it.

## OpenAI

Official page: https://developers.openai.com/api/docs/pricing (checked 2026-12-16)

| Model | Input | Output | Cache read | Cache write | Batch in | Batch out |
|---|---|---|---|---|---|---|
| GPT-6.3 Astra (`gpt-6.3-astra`) | 8 | 40 | 0.4 | n/a | 4 | 20 |
| GPT-6.2 Sol (`gpt-6.2-sol`) | 2 | 10 | 0.1 | n/a | 1 | 5 |
| GPT-6.1 Terra (`gpt-6.1-terra`) | 1 | 5 | 0.05 | n/a | 0.5 | 2.5 |
| GPT-6 Luna (`gpt-6-luna`) | 0.1 | 0.5 | 0.01 | n/a | 0.05 | 0.25 |

## Anthropic

Official page: https://platform.claude.com/docs/en/about-claude/pricing (checked 2026-12-16)

| Model | Input | Output | Cache read | Cache write | Batch in | Batch out |
|---|---|---|---|---|---|---|
| Claude Fable 5.2 (`claude-fable-5-2`) | 8 | 40 | 0.2 | 10 | 4 | 20 |
| Claude Opus 5.5 (`claude-opus-5-5`) | 4 | 20 | 0.2 | 5 | 2 | 10 |
| Claude Sonnet 5.5 (`claude-sonnet-5-5`) | 2 | 10 | 0.1 | 2.5 | 1 | 5 |
| Claude Haiku 5.5 (`claude-haiku-5-5`) | 0.1 | 0.5 | 0.01 | 0.125 | 0.05 | 0.25 |
| Claude Opus 4.1 (legacy) (`claude-opus-4-1`) | 15 | 75 | 1.5 | 18.75 | 7.5 | 37.5 |
| Claude Sonnet 4.5 (legacy) (`claude-sonnet-4-5`) | 3 | 15 | 0.3 | 3.75 | 1.5 | 7.5 |
| Claude Haiku 4.5 (legacy) (`claude-haiku-4-5`) | 1 | 5 | 0.1 | 1.25 | 0.5 | 2.5 |

Notes:
- Claude Haiku 5.5: Price shown is for prompts up to 100k tokens.

## Google

Official page: https://ai.google.dev/gemini-api/docs/pricing (checked 2026-12-16)

| Model | Input | Output | Cache read | Cache write | Batch in | Batch out |
|---|---|---|---|---|---|---|
| Gemini 3.1 Pro (preview) (`gemini-3.1-pro-preview`) | 2 | 12 | 0.2 | n/a | 1 | 6 |
| Gemini 3.5 Flash (`gemini-3.5-flash`) | 1.5 | 9 | 0.15 | n/a | 0.75 | 4.5 |
| Gemini 3.1 Flash-Lite (`gemini-3.1-flash-lite`) | 0.25 | 1.5 | 0.025 | n/a | 0.125 | 0.75 |
| Gemini 2.5 Pro (`gemini-2.5-pro`) | 1.25 | 10 | 0.125 | n/a | 0.625 | 5 |
| Gemini 2.5 Flash (`gemini-2.5-flash`) | 0.3 | 2.5 | 0.03 | n/a | 0.15 | 1.25 |
| Gemini 2.5 Flash-Lite (`gemini-2.5-flash-lite`) | 0.1 | 0.4 | 0.01 | n/a | 0.05 | 0.2 |

Notes:
- Gemini 3.1 Pro (preview): Price shown is for prompts up to 200k tokens.
- Gemini 2.5 Pro: Price shown is for prompts up to 200k tokens.

## Mistral

Official page: https://docs.mistral.ai/inference/pricing (checked 2026-12-16)

| Model | Input | Output | Cache read | Cache write | Batch in | Batch out |
|---|---|---|---|---|---|---|
| Mistral Large 4 (`mistral-large-4`) | 0.7 | 2.1 | 0.07 | n/a | 0.35 | 1.05 |
| Magistral Medium (`magistral-medium`) | 2 | 5 | n/a | n/a | 1 | 2.5 |
| Mistral Small 4 (`mistral-small-4`) | 0.15 | 0.6 | n/a | n/a | 0.075 | 0.3 |
| Ministral 3 (3B) (`ministral-3-3b`) | 0.1 | 0.1 | n/a | n/a | 0.05 | 0.05 |

Notes:
- Magistral Medium: Mistral lists no Medium model; Magistral Medium is the closest mid-tier entry.

## DeepSeek

Official page: https://api-docs.deepseek.com/quick_start/pricing (checked 2026-12-16)

| Model | Input | Output | Cache read | Cache write | Batch in | Batch out |
|---|---|---|---|---|---|---|
| DeepSeek V4 Pro (`deepseek-v4-pro`) | 1.32 | 3.96 | 0.044 | n/a | n/a | n/a |
| DeepSeek V4.1 Flash (`deepseek-v4-flash`) | 0.3 | 1.2 | 0.006 | n/a | n/a | n/a |

Notes:
- DeepSeek V4 Pro: Peak-hour price. Off-peak hours are billed at half.
- DeepSeek V4.1 Flash: Peak-hour price. Off-peak hours are billed at half.

## Groq (open-weight)

Official page: https://console.groq.com/docs/models (checked 2026-12-16)

| Model | Input | Output | Cache read | Cache write | Batch in | Batch out |
|---|---|---|---|---|---|---|
| gpt-oss-120b on Groq (`gpt-oss-120b`) | 0.33 | 0.71 | 0.165 | n/a | 0.165 | 0.355 |
| gpt-oss-20b on Groq (`gpt-oss-20b`) | 0.17 | 0.36 | 0.085 | n/a | 0.085 | 0.18 |

## Known gaps and caveats

- Several price pages were read through a fetch tool that sometimes returned a stored copy of the page, so some figures may lag the live page. **Re-verify every link before relying on a number.**
- DeepSeek is listed at peak-hour prices; off-peak is cheaper, and DeepSeek has no batch API, so the batch lever is never applied to it.
- Groq is listed with two open-weight models only. Its Llama models are priced by contacting sales, so they are not included.
- Mistral's batch price comes from the general 50% batch statement on mistral.ai/pricing, not a per-model row.
- Anthropic prompt caching bills a cache-write fee; the engine charges it. Google bills cache storage per hour; the engine charges it too. We do not claim that Anthropic batch and cache discounts stack.
- Long-context surcharges (e.g. prompts over 200k tokens) are not modelled; the price shown is the standard tier.
