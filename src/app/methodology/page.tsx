import type { Metadata } from "next";
import Link from "next/link";
import { ASSUMPTIONS } from "@/lib/engine";
import { pct } from "@/lib/format";
import { MODELS, PRICES_CHECKED, PRICING_URLS } from "@/lib/models";
import { PROVIDERS, TASKS, TASK_LABELS } from "@/lib/types";

export const metadata: Metadata = {
  title: "Methodology and sources",
  description: "How Tokentrim calculates LLM savings: price sources, quality tiers, lever order and assumptions.",
};

export default function Methodology() {
  return (
    <section className="theme-warm">
      <div className="mx-auto max-w-4xl px-5 py-10">
        <h1 className="display text-5xl sm:text-6xl">
          How we <span className="marker">calculate</span>
        </h1>
        <p className="mt-5 text-lg">
          No AI is used in the maths. The only AI feature reads your plain-English description and fills the form,
          and you review it before anything is calculated.
        </p>

        <h2 className="display mt-10 text-3xl">Order of levers</h2>
        <ol className="mt-3 list-decimal space-y-2 pl-6">
          <li>
            <strong>Model downgrade.</strong> The cheapest list-price model whose quality tier for your task meets your
            requirement (frontier needs tier 3, good enough needs tier 2, cheapest-that-works needs tier 1). Done first,
            because later levers only count on the model we keep.
          </li>
          <li>
            <strong>Routing.</strong> A share of easy requests goes to a cheaper model, the rest stay. Never used for
            &quot;must stay frontier&quot;.
          </li>
          <li>
            <strong>Prompt caching.</strong> The repeated prefix is billed at each provider&apos;s cache rates (including
            cache-write fees and storage fees where they exist). Skipped when the prefix is under{" "}
            {ASSUMPTIONS.minCacheablePrefix} tokens or when it would cost more.
          </li>
          <li>
            <strong>Batch pricing.</strong> The share of requests that can wait 24 hours is billed at the batch rate,
            only where the provider publishes one.
          </li>
          <li>
            <strong>Committed capacity.</strong> A flat {pct(ASSUMPTIONS.commitDiscount)} off the remaining list price,
            as the brief asks us to assume for Meterline.
          </li>
        </ol>
        <p className="mt-3">
          Each lever&apos;s saving is the cost before it minus the cost after it, so the five add up exactly to the
          total. A lever can never make a line more expensive.
        </p>

        <h2 className="display mt-10 text-3xl">Assumptions you should know about</h2>
        <ul className="mt-3 list-disc space-y-2 pl-6">
          <li>Today&apos;s cost is list price with no caching or batching, because that is the situation these tools target.</li>
          <li>
            Cache hit rate is {pct(ASSUMPTIONS.cacheHitRate)} of the repeated prefix in steady traffic. Misses pay the
            provider&apos;s write or normal input price.
          </li>
          <li>
            Where a provider does not publish a cache price, a batch price, or lets batch and cache stack, we count
            nothing rather than guess.
          </li>
          <li>DeepSeek is priced at its peak-hour rates; off-peak is half, so real bills can be lower.</li>
          <li>Models in preview are included and marked; their prices can change.</li>
        </ul>

        <h3 className="mt-6 text-xl font-extrabold">Share of traffic we assume is easy enough to route</h3>
        <table className="mt-3 w-full border-collapse text-left text-sm">
          <caption className="sr-only">Routing assumptions per task</caption>
          <thead>
            <tr className="border-b-2 border-[var(--cool)]">
              <th scope="col" className="py-2 pr-3">Task</th>
              <th scope="col" className="py-2 pr-3">Routed</th>
              <th scope="col" className="py-2">Why</th>
            </tr>
          </thead>
          <tbody>
            {TASKS.map((t) => (
              <tr key={t} className="border-b border-[var(--line)] align-top">
                <th scope="row" className="py-2 pr-3">{TASK_LABELS[t]}</th>
                <td className="py-2 pr-3">{pct(ASSUMPTIONS.routableShare[t])}</td>
                <td className="py-2">{ASSUMPTIONS.routingWhy[t]}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-3 hint">These shares are our own conservative planning assumptions, not benchmark results.</p>

        <h2 className="display mt-10 text-3xl">Quality tiers</h2>
        <p className="mt-3">
          Each model has a tier from 0 to 3 for each task type: 3 is frontier-grade, 2 is reliable in production,
          1 is basic, 0 is not recommended. Tier placement is a judgement call: the repository&apos;s{" "}
          <code>MODEL_TIERS.md</code> lists every placement with its source and says where we had to use judgement.
          Test any recommended model on your own data before switching.
        </p>

        <h2 className="display mt-10 text-3xl">Prices (checked {PRICES_CHECKED})</h2>
        <p className="mt-3">Every price comes from the provider&apos;s official page. USD per 1M tokens.</p>
        <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1">
          {PROVIDERS.map((p) => (
            <li key={p}>
              <a className="font-bold underline underline-offset-4" href={PRICING_URLS[p]} rel="noopener noreferrer">
                {p}
              </a>
            </li>
          ))}
        </ul>
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[640px] border-collapse text-left text-sm">
            <caption className="sr-only">Model prices</caption>
            <thead>
              <tr className="border-b-2 border-[var(--cool)]">
                <th scope="col" className="py-2 pr-3">Model</th>
                <th scope="col" className="py-2 pr-3">Input</th>
                <th scope="col" className="py-2 pr-3">Output</th>
                <th scope="col" className="py-2 pr-3">Cache read</th>
                <th scope="col" className="py-2 pr-3">Batch in / out</th>
              </tr>
            </thead>
            <tbody>
              {MODELS.map((m) => (
                <tr key={m.id} className="border-b border-[var(--line)] align-top">
                  <th scope="row" className="py-2 pr-3">
                    {m.name}
                    <span className="block text-xs font-normal">{m.provider}{m.note ? `. ${m.note}` : ""}</span>
                  </th>
                  <td className="py-2 pr-3 tabular-nums">${m.price.input}</td>
                  <td className="py-2 pr-3 tabular-nums">${m.price.output}</td>
                  <td className="py-2 pr-3 tabular-nums">{m.price.cacheRead !== undefined ? `$${m.price.cacheRead}` : "n/a"}</td>
                  <td className="py-2 pr-3 tabular-nums">
                    {m.price.batchInput !== undefined ? `$${m.price.batchInput} / $${m.price.batchOutput}` : "n/a"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <p className="mt-10">
          <Link href="/#calculator" className="btn">
            Try it on your workload
          </Link>
        </p>
        <p className="mt-8 text-sm">
          Tokentrim is a demo built for a hiring assignment. Meterline is a fictional company.
        </p>
      </div>
    </section>
  );
}
