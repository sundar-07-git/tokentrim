import { describe, expect, it } from "vitest";
import { analyse, analyseLine, portionCost, requiredTier, tradeoffText, ASSUMPTIONS } from "@/lib/engine";
import { MODELS, getModel } from "@/lib/models";
import { LEVERS, type WorkloadLine } from "@/lib/types";

const base: WorkloadLine = {
  label: "test",
  modelId: "gpt-6.2-sol",
  requestsPerMonth: 1_000_000,
  inputTokens: 2000,
  outputTokens: 500,
  task: "chat",
  quality: "good",
  prefixShare: 0,
  batchShare: 0,
};
const line = (over: Partial<WorkloadLine>): WorkloadLine => ({ ...base, ...over });
const model = (id: string) => {
  const m = getModel(id);
  if (!m) throw new Error(id);
  return m;
};
const PLAIN = { cache: false, batch: false };

describe("cost engine", () => {
  it("computes current monthly cost from list prices (hand-calculated)", () => {
    // (2000*$2 + 500*$10) / 1e6 = $0.009 per request, x 1M requests
    expect(portionCost(model("gpt-6.2-sol"), base, 1_000_000, PLAIN)).toBeCloseTo(9000, 6);
    expect(analyseLine(base).stages.current).toBeCloseTo(9000, 6);
  });

  it("prices cached prefixes with each provider's real cache rates", () => {
    const l = line({ prefixShare: 0.6 }); // 1200 prefix tokens
    const cache = { cache: true, batch: false };
    // OpenAI: no write fee. prefix = 0.9*0.10 + 0.1*2.00 = 0.29 -> (800*2 + 1200*0.29 + 500*10)/1e6
    expect(portionCost(model("gpt-6.2-sol"), l, 1_000_000, cache)).toBeCloseTo(6948, 6);
    // Anthropic: misses pay the cache-write price. prefix = 0.9*0.10 + 0.1*2.50 = 0.34
    expect(portionCost(model("claude-sonnet-5-5"), l, 1_000_000, cache)).toBeCloseTo(7008, 6);
    // Google: read price plus hourly storage fee on the prefix (1200 tokens * $1/Mtok/h * 730 h)
    expect(portionCost(model("gemini-3.5-flash"), l, 1_000_000, cache)).toBeCloseTo(6042.876, 3);
  });

  it("never counts caching savings below the minimum cacheable prefix", () => {
    const r = analyseLine(line({ prefixShare: 0.4 })); // 800 tokens < 1024
    expect(r.savings.caching).toBe(0);
    expect(r.notes.join(" ")).toMatch(/minimum/);
  });

  it("enabling a lever can never raise the cost (storage fees can outweigh caching)", () => {
    const tiny = line({ modelId: "gemini-3.1-pro-preview", requestsPerMonth: 100, prefixShare: 0.6 });
    const m = model("gemini-3.1-pro-preview");
    expect(portionCost(m, tiny, 100, { cache: true, batch: false })).toBeCloseTo(portionCost(m, tiny, 100, PLAIN), 9);
  });

  it("applies the 50% batch rate to the batchable share, and none where no batch price exists", () => {
    const l = line({ batchShare: 0.5 });
    // half sync ($0.009) + half batch ($0.0045) = $0.00675 per request
    expect(portionCost(model("gpt-6.2-sol"), l, 1_000_000, { cache: false, batch: true })).toBeCloseTo(6750, 6);
    // DeepSeek publishes no batch discount: batching must not change its cost at all.
    const ds = line({ modelId: "deepseek-v4-flash", batchShare: 1 });
    const dm = model("deepseek-v4-flash");
    expect(portionCost(dm, ds, 1_000_000, { cache: false, batch: true })).toBeCloseTo(portionCost(dm, ds, 1_000_000, PLAIN), 9);
  });

  it("downgrade picks the cheapest model whose tier meets the requirement", () => {
    const l = line({ modelId: "claude-fable-5-2", task: "classification", quality: "cheapest", inputTokens: 500, outputTokens: 50 });
    const r = analyseLine(l);
    const rec = model(r.recommendedId);
    expect(rec.tiers.classification).toBeGreaterThanOrEqual(requiredTier("cheapest"));
    const cost = (m: (typeof MODELS)[number]) => portionCost(m, l, l.requestsPerMonth, PLAIN);
    for (const m of MODELS.filter((x) => x.tiers.classification >= 1)) expect(cost(rec)).toBeLessThanOrEqual(cost(m) + 1e-9);
    expect(r.savings.downgrade).toBeGreaterThan(0);
  });

  it('"must stay frontier" never drops below tier 3 and never routes to a small model', () => {
    const r = analyseLine(line({ modelId: "claude-fable-5-2", quality: "frontier", task: "agentic" }));
    expect(model(r.recommendedId).tiers.agentic).toBe(3);
    expect(r.routeToId).toBeNull();
    for (const o of r.options) expect(o.tier).toBe(3);
  });

  it("does not double count: lever savings sum exactly to the total and caching is priced on the kept model", () => {
    const l = line({ modelId: "claude-opus-4-1", prefixShare: 0.5, inputTokens: 4000, batchShare: 0.3 });
    const r = analyseLine(l);
    const sumLevers = LEVERS.reduce((a, k) => a + r.savings[k], 0);
    expect(sumLevers).toBeCloseTo(r.stages.current - r.stages.commit, 6);
    for (const k of LEVERS) expect(r.savings[k]).toBeGreaterThanOrEqual(-1e-9);
    // Caching on the model we replaced (Opus 4.1) would have saved far more than what we report.
    const opus = model("claude-opus-4-1");
    const naive = portionCost(opus, l, l.requestsPerMonth, PLAIN) - portionCost(opus, l, l.requestsPerMonth, { cache: true, batch: false });
    expect(r.recommendedId).not.toBe("claude-opus-4-1");
    expect(r.savings.caching).toBeLessThan(naive / 2);
    // Stages are monotone non-increasing.
    const s = r.stages;
    expect(s.current).toBeGreaterThanOrEqual(s.downgrade);
    expect(s.downgrade).toBeGreaterThanOrEqual(s.routing);
    expect(s.routing).toBeGreaterThanOrEqual(s.caching);
    expect(s.caching).toBeGreaterThanOrEqual(s.batch);
    expect(s.batch).toBeGreaterThanOrEqual(s.commit);
  });

  it("is honest when the setup is already efficient: only the flat Meterline discount remains", () => {
    const rep = analyse({
      lines: [line({ modelId: "ministral-3-3b", task: "classification", quality: "cheapest", requestsPerMonth: 100_000, inputTokens: 300, outputTokens: 20 })],
    });
    expect(rep.byLever.downgrade).toBe(0);
    expect(rep.byLever.routing).toBe(0);
    expect(rep.alreadyEfficient).toBe(true);
    expect(rep.verdict).toBe("low");
    expect(rep.byLever.commit / rep.currentMonthly).toBeCloseTo(ASSUMPTIONS.commitDiscount, 6);
  });

  it("flags a swap it will not make when the current model is below the requested tier", () => {
    const r = analyseLine(line({ modelId: "ministral-3-3b", task: "agentic", quality: "frontier" }));
    expect(r.recommendedId).toBe("ministral-3-3b");
    expect(r.notes.join(" ")).toMatch(/did not suggest a swap/);
  });

  it("pluralises the tier gap in trade-off text, above and below", () => {
    const text = (from: 1 | 2 | 3, to: 1 | 2 | 3) =>
      tradeoffText({ tier: from, leveredCost: 10 }, { tier: to, leveredCost: 5 }, false);
    expect(text(2, 1)).toMatch(/^1 tier above /);
    expect(text(3, 1)).toMatch(/^2 tiers above /);
    expect(text(1, 2)).toMatch(/^1 tier below /);
    expect(text(1, 3)).toMatch(/^2 tiers below /);
  });

  it("rejects unknown model ids", () => {
    expect(() => analyseLine(line({ modelId: "nope" }))).toThrow(/Unknown model/);
  });
});
