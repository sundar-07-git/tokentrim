# MODEL_TIERS.md

Quality tier per task type, 0 (not suitable) to 3 (frontier). A user's quality requirement maps to a minimum tier: **frontier = 3, good enough = 2, cheapest = 1**. The engine only recommends a model whose tier for that task meets the minimum.

**These are judgement calls, not measurements.** Models are grouped into five classes (F flagship, H high, M mid, S small, XS extra small) and every model in a class gets the same row. Treat the table as a starting hypothesis and test on your own data.

## Class definitions

| Class | chat | classification | summarisation | code | rag | agentic |
|---|---|---|---|---|---|---|
| F | 3 | 3 | 3 | 3 | 3 | 3 |
| H | 3 | 3 | 3 | 3 | 3 | 2 |
| M | 2 | 3 | 3 | 2 | 2 | 2 |
| S | 1 | 2 | 2 | 1 | 1 | 0 |
| XS | 1 | 2 | 1 | 0 | 1 | 0 |

## Rationale per task

- **Classification and extraction**: well-defined labels and short outputs. Even small models do well when given examples, so S and XS reach tier 2 and mid models reach 3.
- **Chat**: small models handle simple support chat (tier 1); tone, multi-turn memory and edge cases need mid or higher.
- **Summarisation**: faithfulness over long inputs is the main risk, so extra-small models stay at tier 1.
- **Code**: small models are fine for boilerplate (tier 1 for S) but not for multi-file reasoning; XS gets 0.
- **RAG / Q&A**: answers come from supplied context, which narrows the gap between tiers, but hallucination control still favours mid or higher for "good enough".
- **Agentic**: long tool-use chains compound errors, so S and XS get 0 and mid models cap at 2.

## Model to class

| Model | Provider | Class |
|---|---|---|
| GPT-6.3 Astra | OpenAI | F |
| GPT-6.2 Sol | OpenAI | M |
| GPT-6.1 Terra | OpenAI | M |
| GPT-6 Luna | OpenAI | S |
| Claude Fable 5.2 | Anthropic | F |
| Claude Opus 5.5 | Anthropic | H |
| Claude Sonnet 5.5 | Anthropic | M |
| Claude Haiku 5.5 | Anthropic | S |
| Claude Opus 4.1 (legacy) | Anthropic | H |
| Claude Sonnet 4.5 (legacy) | Anthropic | M |
| Claude Haiku 4.5 (legacy) | Anthropic | S |
| Gemini 3.1 Pro (preview) | Google | F |
| Gemini 3.5 Flash | Google | M |
| Gemini 3.1 Flash-Lite | Google | S |
| Gemini 2.5 Pro | Google | H |
| Gemini 2.5 Flash | Google | M |
| Gemini 2.5 Flash-Lite | Google | XS |
| Mistral Large 4 | Mistral | H |
| Magistral Medium | Mistral | M |
| Mistral Small 4 | Mistral | S |
| Ministral 3 (3B) | Mistral | XS |
| DeepSeek V4 Pro | DeepSeek | H |
| DeepSeek V4.1 Flash | DeepSeek | S |
| gpt-oss-120b on Groq | Groq (open-weight) | M |
| gpt-oss-20b on Groq | Groq (open-weight) | XS |

## Sources to check yourself

These are where to look when you re-verify a placement. We did **not** individually verify each link or score for this submission; open them and judge for yourself.

- LMArena leaderboard: https://lmarena.ai/leaderboard
- Artificial Analysis model comparison: https://artificialanalysis.ai/models
- Provider model overviews: https://developers.openai.com/api/docs/pricing , https://platform.claude.com/docs/en/about-claude/pricing , https://ai.google.dev/gemini-api/docs/pricing , https://docs.mistral.ai/inference/pricing , https://api-docs.deepseek.com/quick_start/pricing , https://console.groq.com/docs/models

## Honest limits

- Placement is by provider-stated positioning (flagship, mid, small) plus our reading of public leaderboards, not our own evals.
- Models in the same class are treated as equal, although real differences exist inside a class.
- The recommendation picks the cheapest list price meeting the tier. It does not consider latency, context length, rate limits or data-residency needs.
- Legacy models are kept in the catalogue because people still run them, but they are placed by price and release generation.
