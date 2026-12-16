import type { Model, Provider, Task, Tier } from "./types";

/**
 * Model catalogue. Every price here is copied from the official page listed in
 * PRICING_SOURCES.md (checked 2026-12-16). Tier placement is a judgement call
 * documented in MODEL_TIERS.md.
 *
 * Tier arrays are ordered: chat, classification, summarisation, code, rag, agentic.
 */
export const PRICES_CHECKED = "2026-12-16";

type TierRow = [Tier, Tier, Tier, Tier, Tier, Tier];

/** Reusable tier classes; see MODEL_TIERS.md for what each class means. */
const CLASS: Record<"F" | "H" | "M" | "S" | "XS", TierRow> = {
  F: [3, 3, 3, 3, 3, 3],
  H: [3, 3, 3, 3, 3, 2],
  M: [2, 3, 3, 2, 2, 2],
  S: [1, 2, 2, 1, 1, 0],
  XS: [1, 2, 1, 0, 1, 0],
};

const TASK_ORDER: Task[] = ["chat", "classification", "summarisation", "code", "rag", "agentic"];

function tiers(row: TierRow): Record<Task, Tier> {
  return Object.fromEntries(TASK_ORDER.map((t, i) => [t, row[i]])) as Record<Task, Tier>;
}

export const MODELS: Model[] = [
  // ---- OpenAI -------------------------------------------------------------
  {
    id: "gpt-6.3-astra",
    provider: "OpenAI",
    name: "GPT-6.3 Astra",
    rank: "flagship",
    price: { input: 8, output: 40, cacheRead: 0.4, batchInput: 4, batchOutput: 20, batchCacheRead: 0.2 },
    tiers: tiers(CLASS.F),
  },
  {
    id: "gpt-6.2-sol",
    provider: "OpenAI",
    name: "GPT-6.2 Sol",
    rank: "mid",
    price: { input: 2, output: 10, cacheRead: 0.1, batchInput: 1, batchOutput: 5, batchCacheRead: 0.05 },
    tiers: tiers(CLASS.M),
  },
  {
    id: "gpt-6.1-terra",
    provider: "OpenAI",
    name: "GPT-6.1 Terra",
    rank: "other",
    price: { input: 1, output: 5, cacheRead: 0.05, batchInput: 0.5, batchOutput: 2.5, batchCacheRead: 0.025 },
    tiers: tiers(CLASS.M),
  },
  {
    id: "gpt-6-luna",
    provider: "OpenAI",
    name: "GPT-6 Luna",
    rank: "small",
    price: { input: 0.1, output: 0.5, cacheRead: 0.01, batchInput: 0.05, batchOutput: 0.25, batchCacheRead: 0.005 },
    tiers: tiers(CLASS.S),
  },

  // ---- Anthropic ----------------------------------------------------------
  {
    id: "claude-fable-5-2",
    provider: "Anthropic",
    name: "Claude Fable 5.2",
    rank: "flagship",
    price: { input: 8, output: 40, cacheRead: 0.2, cacheWrite: 10, batchInput: 4, batchOutput: 20 },
    tiers: tiers(CLASS.F),
  },
  {
    id: "claude-opus-5-5",
    provider: "Anthropic",
    name: "Claude Opus 5.5",
    rank: "other",
    price: { input: 4, output: 20, cacheRead: 0.2, cacheWrite: 5, batchInput: 2, batchOutput: 10 },
    tiers: tiers(CLASS.H),
  },
  {
    id: "claude-sonnet-5-5",
    provider: "Anthropic",
    name: "Claude Sonnet 5.5",
    rank: "mid",
    price: { input: 2, output: 10, cacheRead: 0.1, cacheWrite: 2.5, batchInput: 1, batchOutput: 5 },
    tiers: tiers(CLASS.M),
  },
  {
    id: "claude-haiku-5-5",
    provider: "Anthropic",
    name: "Claude Haiku 5.5",
    rank: "small",
    price: { input: 0.1, output: 0.5, cacheRead: 0.01, cacheWrite: 0.125, batchInput: 0.05, batchOutput: 0.25 },
    tiers: tiers(CLASS.S),
    note: "Price shown is for prompts up to 100k tokens.",
  },
  {
    id: "claude-opus-4-1",
    provider: "Anthropic",
    name: "Claude Opus 4.1 (legacy)",
    rank: "other",
    price: { input: 15, output: 75, cacheRead: 1.5, cacheWrite: 18.75, batchInput: 7.5, batchOutput: 37.5 },
    tiers: tiers(CLASS.H),
  },
  {
    id: "claude-sonnet-4-5",
    provider: "Anthropic",
    name: "Claude Sonnet 4.5 (legacy)",
    rank: "other",
    price: { input: 3, output: 15, cacheRead: 0.3, cacheWrite: 3.75, batchInput: 1.5, batchOutput: 7.5 },
    tiers: tiers(CLASS.M),
  },
  {
    id: "claude-haiku-4-5",
    provider: "Anthropic",
    name: "Claude Haiku 4.5 (legacy)",
    rank: "other",
    price: { input: 1, output: 5, cacheRead: 0.1, cacheWrite: 1.25, batchInput: 0.5, batchOutput: 2.5 },
    tiers: tiers(CLASS.S),
  },

  // ---- Google -------------------------------------------------------------
  {
    id: "gemini-3.1-pro-preview",
    provider: "Google",
    name: "Gemini 3.1 Pro (preview)",
    rank: "flagship",
    price: {
      input: 2, output: 12, cacheRead: 0.2, cacheStoragePerHour: 4.5,
      batchInput: 1, batchOutput: 6, batchCacheRead: 0.2,
    },
    tiers: tiers(CLASS.F),
    note: "Price shown is for prompts up to 200k tokens.",
  },
  {
    id: "gemini-3.5-flash",
    provider: "Google",
    name: "Gemini 3.5 Flash",
    rank: "mid",
    price: {
      input: 1.5, output: 9, cacheRead: 0.15, cacheStoragePerHour: 1,
      batchInput: 0.75, batchOutput: 4.5, batchCacheRead: 0.075,
    },
    tiers: tiers(CLASS.M),
  },
  {
    id: "gemini-3.1-flash-lite",
    provider: "Google",
    name: "Gemini 3.1 Flash-Lite",
    rank: "small",
    price: {
      input: 0.25, output: 1.5, cacheRead: 0.025, cacheStoragePerHour: 1,
      batchInput: 0.125, batchOutput: 0.75, batchCacheRead: 0.0125,
    },
    tiers: tiers(CLASS.S),
  },
  {
    id: "gemini-2.5-pro",
    provider: "Google",
    name: "Gemini 2.5 Pro",
    rank: "other",
    price: {
      input: 1.25, output: 10, cacheRead: 0.125, cacheStoragePerHour: 4.5,
      batchInput: 0.625, batchOutput: 5, batchCacheRead: 0.125,
    },
    tiers: tiers(CLASS.H),
    note: "Price shown is for prompts up to 200k tokens.",
  },
  {
    id: "gemini-2.5-flash",
    provider: "Google",
    name: "Gemini 2.5 Flash",
    rank: "other",
    price: {
      input: 0.3, output: 2.5, cacheRead: 0.03, cacheStoragePerHour: 1,
      batchInput: 0.15, batchOutput: 1.25, batchCacheRead: 0.03,
    },
    tiers: tiers(CLASS.M),
  },
  {
    id: "gemini-2.5-flash-lite",
    provider: "Google",
    name: "Gemini 2.5 Flash-Lite",
    rank: "other",
    price: {
      input: 0.1, output: 0.4, cacheRead: 0.01, cacheStoragePerHour: 1,
      batchInput: 0.05, batchOutput: 0.2, batchCacheRead: 0.01,
    },
    tiers: tiers(CLASS.XS),
  },

  // ---- Mistral ------------------------------------------------------------
  {
    id: "mistral-large-4",
    provider: "Mistral",
    name: "Mistral Large 4",
    rank: "flagship",
    price: { input: 0.7, output: 2.1, cacheRead: 0.07, batchInput: 0.35, batchOutput: 1.05 },
    tiers: tiers(CLASS.H),
  },
  {
    id: "magistral-medium",
    provider: "Mistral",
    name: "Magistral Medium",
    rank: "mid",
    price: { input: 2, output: 5, batchInput: 1, batchOutput: 2.5 },
    tiers: tiers(CLASS.M),
    note: "Mistral lists no Medium model; Magistral Medium is the closest mid-tier entry.",
  },
  {
    id: "mistral-small-4",
    provider: "Mistral",
    name: "Mistral Small 4",
    rank: "other",
    price: { input: 0.15, output: 0.6, batchInput: 0.075, batchOutput: 0.3 },
    tiers: tiers(CLASS.S),
  },
  {
    id: "ministral-3-3b",
    provider: "Mistral",
    name: "Ministral 3 (3B)",
    rank: "small",
    price: { input: 0.1, output: 0.1, batchInput: 0.05, batchOutput: 0.05 },
    tiers: tiers(CLASS.XS),
  },

  // ---- DeepSeek (peak-hour list price; off-peak is half) -------------------
  {
    id: "deepseek-v4-pro",
    provider: "DeepSeek",
    name: "DeepSeek V4 Pro",
    rank: "flagship",
    price: { input: 1.32, output: 3.96, cacheRead: 0.044 },
    tiers: tiers(CLASS.H),
    note: "Peak-hour price. Off-peak hours are billed at half.",
  },
  {
    id: "deepseek-v4-flash",
    provider: "DeepSeek",
    name: "DeepSeek V4.1 Flash",
    rank: "small",
    price: { input: 0.3, output: 1.2, cacheRead: 0.006 },
    tiers: tiers(CLASS.S),
    note: "Peak-hour price. Off-peak hours are billed at half.",
  },

  // ---- Open-weight models hosted on Groq ----------------------------------
  {
    id: "gpt-oss-120b",
    provider: "Groq (open-weight)",
    name: "gpt-oss-120b on Groq",
    rank: "flagship",
    price: { input: 0.33, output: 0.71, cacheRead: 0.165, batchInput: 0.165, batchOutput: 0.355 },
    tiers: tiers(CLASS.M),
  },
  {
    id: "gpt-oss-20b",
    provider: "Groq (open-weight)",
    name: "gpt-oss-20b on Groq",
    rank: "small",
    price: { input: 0.17, output: 0.36, cacheRead: 0.085, batchInput: 0.085, batchOutput: 0.18 },
    tiers: tiers(CLASS.XS),
  },
];

const BY_ID = new Map(MODELS.map((m) => [m.id, m]));

export function getModel(id: string): Model | undefined {
  return BY_ID.get(id);
}

export function modelsByProvider(): Record<Provider, Model[]> {
  const out = {} as Record<Provider, Model[]>;
  for (const m of MODELS) (out[m.provider] ??= []).push(m);
  return out;
}

/** Official pricing pages, mirrored in PRICING_SOURCES.md. */
export const PRICING_URLS: Record<Provider, string> = {
  OpenAI: "https://developers.openai.com/api/docs/pricing",
  Anthropic: "https://platform.claude.com/docs/en/about-claude/pricing",
  Google: "https://ai.google.dev/gemini-api/docs/pricing",
  Mistral: "https://docs.mistral.ai/inference/pricing",
  DeepSeek: "https://api-docs.deepseek.com/quick_start/pricing",
  "Groq (open-weight)": "https://console.groq.com/docs/models",
};
