import { z } from "zod";

export const TASKS = [
  "chat",
  "classification",
  "summarisation",
  "code",
  "rag",
  "agentic",
] as const;
export type Task = (typeof TASKS)[number];

export const TASK_LABELS: Record<Task, string> = {
  chat: "Chat assistant",
  classification: "Classification / extraction",
  summarisation: "Summarisation",
  code: "Code generation",
  rag: "RAG / Q&A",
  agentic: "Agentic / multi-step",
};

export const QUALITY = ["frontier", "good", "cheapest"] as const;
export type Quality = (typeof QUALITY)[number];

export const QUALITY_LABELS: Record<Quality, string> = {
  frontier: "Must stay frontier",
  good: "Good enough is fine",
  cheapest: "Cheapest that works",
};

/** 0 = not recommended, 1 = basic, 2 = reliable in production, 3 = frontier-grade (per task). */
export type Tier = 0 | 1 | 2 | 3;

export const PROVIDERS = [
  "OpenAI",
  "Anthropic",
  "Google",
  "Mistral",
  "DeepSeek",
  "Groq (open-weight)",
] as const;
export type Provider = (typeof PROVIDERS)[number];

/** USD per 1M tokens. Optional fields are `undefined` when the provider does not offer the feature. */
export interface ModelPrice {
  input: number;
  output: number;
  cacheRead?: number;
  cacheWrite?: number;
  batchInput?: number;
  batchOutput?: number;
  /** Cached-input price on the batch API; only set if the provider lets the two stack. */
  batchCacheRead?: number;
  /** USD per 1M cached tokens per hour (Google charges storage). */
  cacheStoragePerHour?: number;
}

export interface Model {
  id: string;
  provider: Provider;
  name: string;
  /** Position inside the provider's own line-up. */
  rank: "flagship" | "mid" | "small" | "other";
  price: ModelPrice;
  /** Tier per task, see MODEL_TIERS.md for the sources and judgement notes. */
  tiers: Record<Task, Tier>;
  note?: string;
}

/** One line of a user's workload. */
export const lineSchema = z.object({
  label: z.string().trim().max(80).default(""),
  modelId: z.string().min(1).max(64),
  requestsPerMonth: z.number().finite().min(1).max(10_000_000_000),
  inputTokens: z.number().finite().min(1).max(2_000_000),
  outputTokens: z.number().finite().min(1).max(500_000),
  task: z.enum(TASKS),
  quality: z.enum(QUALITY),
  /** Share of input tokens that is an identical repeated prefix, 0..1. */
  prefixShare: z.number().finite().min(0).max(1),
  /** Share of requests that can wait up to 24h, 0..1. */
  batchShare: z.number().finite().min(0).max(1),
});
export type WorkloadLine = z.infer<typeof lineSchema>;

export const workloadSchema = z.object({
  lines: z.array(lineSchema).min(1).max(8),
});
export type Workload = z.infer<typeof workloadSchema>;

export const LEVERS = ["downgrade", "routing", "caching", "batch", "commit"] as const;
export type Lever = (typeof LEVERS)[number];

export const LEVER_LABELS: Record<Lever, string> = {
  downgrade: "Model downgrade",
  routing: "Smart routing",
  caching: "Prompt caching",
  batch: "Batch pricing",
  commit: "Committed capacity",
};
