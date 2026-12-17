import { MODELS, getModel } from "./models";
import {
  LEVERS,
  type Lever,
  type Model,
  type Quality,
  type Task,
  type Tier,
  type Workload,
  type WorkloadLine,
} from "./types";

/**
 * Deterministic cost engine. No LLM is involved anywhere in this file.
 *
 * Levers are applied in a fixed order, each one on the result of the previous:
 *   1. downgrade  (pick the model first: later levers only count on the model we keep)
 *   2. routing    (split traffic between the kept model and a cheaper one)
 *   3. caching    (prices the repeated prefix at each provider's cache rate)
 *   4. batch      (prices the share that can wait at the batch rate)
 *   5. commit     (Meterline's flat discount on whatever list spend is left)
 * Savings of a lever = cost before it - cost after it, so nothing is counted twice.
 */

export const ASSUMPTIONS = {
  /** Meterline's committed-capacity discount, flat on list price (brief says assume 20%). */
  commitDiscount: 0.2,
  /** Share of cacheable prefix tokens that hit the cache in steady state. */
  cacheHitRate: 0.9,
  /** Prefixes shorter than this are not cacheable (conservative: the strictest common provider minimum). */
  minCacheablePrefix: 1024,
  /** Hours the cached prefix is kept alive per month (only matters for providers that bill storage). */
  hoursPerMonth: 730,
  /**
   * Share of traffic assumed "easy" enough for a small model, per task. These are our own
   * conservative planning assumptions, not benchmark results.
   */
  routableShare: {
    chat: 0.3,
    classification: 0,
    summarisation: 0.25,
    code: 0.15,
    rag: 0.25,
    agentic: 0.1,
  } satisfies Record<Task, number>,
  routingWhy: {
    chat: "Greetings, FAQs and short follow-ups are a large share of chat traffic.",
    classification: "Not used: the downgrade lever already moves this task to the cheapest capable model.",
    summarisation: "Short or simple documents rarely need a bigger model.",
    code: "Boilerplate and small edits are easy; we keep this share low because failures are costly.",
    rag: "Questions whose answer sits verbatim in the retrieved context are easy.",
    agentic: "Only trivial tool-selection steps are routed; planning steps stay on the main model.",
  } satisfies Record<Task, string>,
} as const;

export function requiredTier(q: Quality): Tier {
  return q === "frontier" ? 3 : q === "good" ? 2 : 1;
}

type PortionOpts = { cache: boolean; batch: boolean };

/**
 * Monthly cost of sending `requests` requests of this line to `model`.
 * With `opts.cache` / `opts.batch` the cheapest allowed combination is used, so enabling a
 * lever can never increase the cost (for example when cache storage fees outweigh the savings).
 */
export function portionCost(model: Model, line: WorkloadLine, requests: number, opts: PortionOpts): number {
  if (requests <= 0) return 0;
  const p = model.price;
  const I = line.inputTokens;
  const O = line.outputTokens;
  const prefix = line.prefixShare * I;
  const hit = ASSUMPTIONS.cacheHitRate;

  const cacheChoices = opts.cache && p.cacheRead !== undefined && prefix >= ASSUMPTIONS.minCacheablePrefix ? [false, true] : [false];
  const batchChoices =
    opts.batch && p.batchInput !== undefined && p.batchOutput !== undefined && line.batchShare > 0 ? [false, true] : [false];

  let best = Infinity;
  for (const useCache of cacheChoices) {
    for (const useBatch of batchChoices) {
      const batchReq = useBatch ? requests * line.batchShare : 0;
      const syncReq = requests - batchReq;

      const prefixSync = useCache ? hit * p.cacheRead! + (1 - hit) * (p.cacheWrite ?? p.input) : p.input;
      const syncPerReq = ((I - prefix) * p.input + prefix * prefixSync + O * p.output) / 1e6;
      let cost = syncReq * syncPerReq;

      if (useBatch) {
        const bIn = p.batchInput!;
        const prefixBatch =
          useCache && p.batchCacheRead !== undefined ? hit * p.batchCacheRead + (1 - hit) * bIn : bIn;
        const batchPerReq = ((I - prefix) * bIn + prefix * prefixBatch + O * p.batchOutput!) / 1e6;
        cost += batchReq * batchPerReq;
      }

      if (useCache && p.cacheStoragePerHour) {
        cost += (prefix / 1e6) * p.cacheStoragePerHour * ASSUMPTIONS.hoursPerMonth;
      }
      best = Math.min(best, cost);
    }
  }
  return best;
}

const PLAIN: PortionOpts = { cache: false, batch: false };

export interface Option {
  modelId: string;
  tier: Tier;
  /** List-price monthly cost, no levers. */
  listCost: number;
  /** Monthly cost with caching + batch where the provider supports them. */
  leveredCost: number;
  tradeoff: string;
  isCurrent: boolean;
  isRecommended: boolean;
}

export interface LineResult {
  line: WorkloadLine;
  currentId: string;
  recommendedId: string;
  routeToId: string | null;
  routeShare: number;
  /** Monthly cost after each stage. */
  stages: { current: number; downgrade: number; routing: number; caching: number; batch: number; commit: number };
  savings: Record<Lever, number>;
  totalSavings: number;
  options: Option[];
  reason: string;
  notes: string[];
}

export interface Report {
  lines: LineResult[];
  currentMonthly: number;
  optimisedMonthly: number;
  monthlySavings: number;
  annualSavings: number;
  savingsPct: number;
  byLever: Record<Lever, number>;
  verdict: "high" | "mid" | "low";
  /** True when, ignoring Meterline's flat discount, the setup is already near-optimal (<5% saveable). */
  alreadyEfficient: boolean;
}

export const HIGH_SAVINGS = 1000;
export const LOW_SAVINGS = 50;

const fmtMoney = (n: number) => (n >= 100 ? `$${Math.round(n).toLocaleString("en-US")}` : `$${n.toFixed(2)}`);

export function tradeoffText(opt: { tier: Tier; leveredCost: number }, rec: { tier: Tier; leveredCost: number }, isRec: boolean): string {
  if (isRec) return "Our pick: lowest list price that meets your quality bar.";
  const dTier = opt.tier - rec.tier;
  const dCost = opt.leveredCost - rec.leveredCost;
  const tierPart = dTier > 0 ? `${dTier} tier${dTier > 1 ? "s" : ""} above` : dTier < 0 ? `${-dTier} tier${dTier < -1 ? "s" : ""} below` : "same tier as";
  const costPart = dCost >= 0 ? `${fmtMoney(dCost)}/mo more` : `${fmtMoney(-dCost)}/mo less`;
  return `${tierPart} our pick for ${costPart}.`;
}

export function analyseLine(line: WorkloadLine): LineResult {
  const current = getModel(line.modelId);
  if (!current) throw new Error(`Unknown model: ${line.modelId}`);
  const R = line.requestsPerMonth;
  const req = requiredTier(line.quality);
  const notes: string[] = [];

  const meets = (m: Model) => m.tiers[line.task] >= req;
  const listCostOf = (m: Model) => portionCost(m, line, R, PLAIN);

  // ---- 1. downgrade ----------------------------------------------------
  const c0 = listCostOf(current);
  let recommended = current;
  if (!meets(current)) {
    notes.push(
      `${current.name} is rated tier ${current.tiers[line.task]} for this task, below the tier ${req} you asked for, so we did not suggest a swap.`,
    );
  } else {
    const cheapest = MODELS.filter(meets).sort((a, b) => listCostOf(a) - listCostOf(b) || a.price.output - b.price.output)[0];
    if (cheapest && listCostOf(cheapest) < c0 - 1e-9) recommended = cheapest;
  }
  const c1 = listCostOf(recommended);

  // ---- 2. routing ------------------------------------------------------
  let routeTo: Model | null = null;
  let routeShare = 0;
  let c2 = c1;
  const floor = req - 1;
  const share = ASSUMPTIONS.routableShare[line.task];
  if (line.quality !== "frontier" && floor >= 1 && share > 0) {
    const target = MODELS.filter((m) => m.tiers[line.task] >= floor && m.id !== recommended.id)
      .sort((a, b) => listCostOf(a) - listCostOf(b))[0];
    if (target) {
      const mixed = portionCost(recommended, line, R * (1 - share), PLAIN) + portionCost(target, line, R * share, PLAIN);
      if (mixed < c1 - 1e-9) {
        routeTo = target;
        routeShare = share;
        c2 = mixed;
      }
    }
  }

  const plan = (opts: PortionOpts) =>
    routeTo
      ? portionCost(recommended, line, R * (1 - routeShare), opts) + portionCost(routeTo, line, R * routeShare, opts)
      : portionCost(recommended, line, R, opts);

  // ---- 3. caching, 4. batch, 5. commit ---------------------------------
  const c3 = plan({ cache: true, batch: false });
  const c4 = plan({ cache: true, batch: true });
  const c5 = c4 * (1 - ASSUMPTIONS.commitDiscount);

  const savings: Record<Lever, number> = {
    downgrade: c0 - c1,
    routing: c1 - c2,
    caching: c2 - c3,
    batch: c3 - c4,
    commit: c4 - c5,
  };
  const totalSavings = c0 - c5;

  // ---- notes & reason --------------------------------------------------
  const finalModels = [recommended, ...(routeTo ? [routeTo] : [])];
  if (line.prefixShare > 0 && savings.caching < 0.005) {
    const prefixTokens = Math.round(line.prefixShare * line.inputTokens);
    if (prefixTokens < ASSUMPTIONS.minCacheablePrefix) {
      notes.push(`The repeated prefix is about ${prefixTokens} tokens, under the ~${ASSUMPTIONS.minCacheablePrefix}-token minimum most providers need for caching.`);
    } else if (finalModels.every((m) => m.price.cacheRead === undefined)) {
      notes.push(`${recommended.name} has no published prompt-cache price, so no caching savings are counted.`);
    }
  }
  if (line.batchShare > 0 && savings.batch < 0.005) {
    notes.push(`${recommended.provider} publishes no batch discount for ${recommended.name}, so no batch savings are counted.`);
  }

  const parts: string[] = [];
  if (recommended.id !== current.id) {
    parts.push(
      `Move from ${current.name} to ${recommended.name} (tier ${recommended.tiers[line.task]} for this task, which meets "${qualityWords(line.quality)}")`,
    );
  }
  if (routeTo) parts.push(`route ~${Math.round(routeShare * 100)}% of easy requests to ${routeTo.name}`);
  if (savings.caching >= 0.005) parts.push(`cache the ~${Math.round(line.prefixShare * line.inputTokens).toLocaleString("en-US")}-token repeated prefix`);
  if (savings.batch >= 0.005) parts.push(`send ${Math.round(line.batchShare * 100)}% of traffic through the batch API`);
  parts.push(`take Meterline's flat ${Math.round(ASSUMPTIONS.commitDiscount * 100)}% committed-capacity discount`);
  const levers = parts.slice(0, -1);
  const reason = levers.length
    ? capitalise(levers.join(", ")) + "."
    : `Already on the cheapest model that meets your quality bar, and no caching or batch lever applies. Only the committed-capacity discount helps.`;

  // ---- top three options ----------------------------------------------
  const candidates = MODELS.filter(meets).sort((a, b) => listCostOf(a) - listCostOf(b));
  const top = candidates.slice(0, 3);
  if (!top.some((m) => m.id === current.id) && meets(current)) top.splice(2, 1, current);
  const recLevered = portionCost(recommended, line, R, { cache: true, batch: true });
  const options: Option[] = top.map((m) => {
    const lev = portionCost(m, line, R, { cache: true, batch: true });
    const tier = m.tiers[line.task];
    return {
      modelId: m.id,
      tier,
      listCost: listCostOf(m),
      leveredCost: lev,
      tradeoff: tradeoffText({ tier, leveredCost: lev }, { tier: recommended.tiers[line.task], leveredCost: recLevered }, m.id === recommended.id),
      isCurrent: m.id === current.id,
      isRecommended: m.id === recommended.id,
    };
  });

  return {
    line,
    currentId: current.id,
    recommendedId: recommended.id,
    routeToId: routeTo?.id ?? null,
    routeShare,
    stages: { current: c0, downgrade: c1, routing: c2, caching: c3, batch: c4, commit: c5 },
    savings,
    totalSavings,
    options,
    reason,
    notes,
  };
}

function qualityWords(q: Quality) {
  return q === "frontier" ? "must stay frontier" : q === "good" ? "good enough is fine" : "cheapest that works";
}
function capitalise(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

export function analyse(workload: Workload): Report {
  const lines = workload.lines.map(analyseLine);
  const currentMonthly = sum(lines.map((l) => l.stages.current));
  const optimisedMonthly = sum(lines.map((l) => l.stages.commit));
  const monthlySavings = currentMonthly - optimisedMonthly;
  const byLever = Object.fromEntries(LEVERS.map((k) => [k, sum(lines.map((l) => l.savings[k]))])) as Record<Lever, number>;
  return {
    lines,
    currentMonthly,
    optimisedMonthly,
    monthlySavings,
    annualSavings: monthlySavings * 12,
    savingsPct: currentMonthly > 0 ? monthlySavings / currentMonthly : 0,
    byLever,
    verdict: monthlySavings > HIGH_SAVINGS ? "high" : monthlySavings < LOW_SAVINGS ? "low" : "mid",
    alreadyEfficient:
      currentMonthly <= 0 || (monthlySavings - byLever.commit) / currentMonthly < 0.05,
  };
}

const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
