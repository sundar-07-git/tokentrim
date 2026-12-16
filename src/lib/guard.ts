import { createHash } from "node:crypto";
import { bumpCounter } from "./store";

/** Hash the caller's IP so raw addresses are never stored as counter keys. */
export function clientKey(req: Request): string {
  const fwd = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim();
  const ip = fwd || req.headers.get("x-real-ip") || "unknown";
  const salt = process.env.RATE_LIMIT_SALT ?? "dev-salt";
  return createHash("sha256").update(`${salt}:${ip}`).digest("hex").slice(0, 24);
}

/** Per-IP fixed-window rate limit. Returns true when the request may proceed. */
export function rateLimit(req: Request, name: string, limit: number, windowSeconds: number): Promise<boolean> {
  return bumpCounter(`rl:${name}:${clientKey(req)}`, limit, windowSeconds);
}

// ---- daily LLM spend cap -----------------------------------------------------

/**
 * Worst-case price per 1M tokens we budget for, deliberately higher than the model we use
 * (gemini-3.1-flash-lite is $0.25 / $1.50). Over-estimating makes the cap trip early, never late.
 */
const BUDGET_PRICE = { inputPerM: 0.3, outputPerM: 2.5 };
export const MAX_OUTPUT_TOKENS = 1500;

/** Estimated worst-case cost of one intake call, in micro-dollars. Reserved before the call. */
export function estimateCallMicros(promptChars: number): number {
  const inputTokens = Math.ceil(promptChars / 3); // 3 chars/token overestimates for English
  const usd = (inputTokens * BUDGET_PRICE.inputPerM + MAX_OUTPUT_TOKENS * BUDGET_PRICE.outputPerM) / 1e6;
  return Math.ceil(usd * 1e6);
}

export function dailyCapMicros(): number {
  const usd = Number(process.env.DAILY_LLM_CAP_USD ?? "1");
  const safe = Number.isFinite(usd) && usd > 0 ? Math.min(usd, 5) : 1; // never above the brief's $5/day
  return Math.round(safe * 1e6);
}

/** Reserve budget for one call. False means the daily cap is hit: the caller must not call the LLM. */
export function reserveLlmBudget(promptChars: number): Promise<boolean> {
  const day = new Date().toISOString().slice(0, 10);
  return bumpCounter(`spend:${day}`, dailyCapMicros(), 86_400, estimateCallMicros(promptChars));
}
