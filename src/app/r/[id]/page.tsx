import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import LeadForm from "@/components/LeadForm";
import LeverChart from "@/components/LeverChart";
import ShareButton from "@/components/ShareButton";
import Wave from "@/components/Wave";
import { ASSUMPTIONS, HIGH_SAVINGS, LOW_SAVINGS, type LineResult } from "@/lib/engine";
import { compactNumber, money, moneyBig, pct, pctSaved } from "@/lib/format";
import { getModel } from "@/lib/models";
import { loadReport } from "@/lib/report";
import { LEVER_LABELS, QUALITY_LABELS, TASK_LABELS } from "@/lib/types";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const report = await loadReport(id);
  if (!report) return { title: "Report not found", robots: { index: false } };
  const title =
    report.verdict === "low"
      ? "This LLM setup is already close to efficient"
      : `Save ${moneyBig(report.annualSavings)} a year on LLM costs`;
  const description = `${money(report.currentMonthly)}/mo today vs ${money(report.optimisedMonthly)}/mo optimised across ${report.lines.length} workload${report.lines.length > 1 ? "s" : ""}. See which model, caching, batch and routing moves get there.`;
  return {
    title,
    description,
    openGraph: { title, description, type: "article" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default async function ReportPage({ params }: Props) {
  const { id } = await params;
  const report = await loadReport(id);
  if (!report) notFound();

  const { verdict, alreadyEfficient } = report;
  const honestLow = verdict === "low" || alreadyEfficient;
  const shareTitle = honestLow ? "My LLM setup is already efficient" : `I could save ${moneyBig(report.annualSavings)} a year on LLM costs`;

  return (
    <>
      {/* ---------- headline numbers ---------- */}
      <section className="theme-warm dots">
        <div className="mx-auto max-w-6xl px-5 pb-14 pt-8">
          <p className="badge">Your LLM cost report</p>
          <h1 className="display mt-4 text-4xl sm:text-6xl">
            {honestLow ? (
              <>
                Already <span className="marker">lean</span>.
              </>
            ) : (
              <>
                You could save <span className="marker">{moneyBig(report.annualSavings)}</span> a year
              </>
            )}
          </h1>

          <dl className="mt-8 grid gap-5 sm:grid-cols-3">
            <Stat label="Spending now" value={money(report.currentMonthly)} unit="per month" />
            <Stat label="Optimised" value={money(report.optimisedMonthly)} unit="per month" />
            <Stat
              label="Annual savings"
              value={money(report.annualSavings)}
              unit={`${pctSaved(report.savingsPct)} less`}
              strong
            />
          </dl>

          <div className="mt-8 flex flex-wrap gap-4">
            <ShareButton title={shareTitle} />
            <Link href="/#calculator" className="btn btn-ghost">
              Edit my numbers
            </Link>
          </div>
        </div>
      </section>

      <Wave from="warm" to="cool" />

      {/* ---------- verdict + lever chart (cool) ---------- */}
      <section className="theme-cool py-12">
        <div className="mx-auto grid max-w-6xl gap-8 px-5 lg:grid-cols-2">
          <div>
            <h2 className="display text-4xl">Where the savings come from</h2>
            <p className="mt-3 max-w-md">
              Levers are applied in this order, each on the result of the one before, so nothing is counted twice.
              Caching a model we&apos;ve already replaced would be fake savings, so it isn&apos;t counted.
            </p>
            <div className="card mt-6 p-6">
              <LeverChart byLever={report.byLever} total={report.monthlySavings} />
            </div>
          </div>

          <div className="grid content-start gap-6">
            {verdict === "high" && !alreadyEfficient && (
              <div className="card p-6">
                <p className="badge">Over {money(HIGH_SAVINGS)} a month</p>
                <h2 className="display mt-3 text-3xl">Capture even more with Meterline</h2>
                <p className="mt-3">
                  Meterline sells committed API capacity at a discount and routes each request to the cheapest model
                  that can handle it. The figures above include a flat {Math.round(ASSUMPTIONS.commitDiscount * 100)}%
                  committed-capacity discount ({money(report.byLever.commit)}/mo). Book a call below to see what that
                  looks like on your real traffic.
                </p>
                <a href="#save" className="btn mt-4">
                  Book a call
                </a>
              </div>
            )}
            {honestLow && (
              <div className="card p-6">
                <p className="badge">The honest answer</p>
                <h2 className="display mt-3 text-3xl">There isn&apos;t much to trim</h2>
                <p className="mt-3">
                  {verdict === "low"
                    ? `Under ${money(LOW_SAVINGS)} a month is possible here, which isn't worth a migration.`
                    : "Your setup is already close to the cheapest option that meets your quality bar."}{" "}
                  We won&apos;t invent savings. Prices change often, so we can tell you when something worth switching
                  for shows up.
                </p>
                <a href="#save" className="btn mt-4">
                  Tell me when prices drop
                </a>
              </div>
            )}
            {!honestLow && verdict !== "high" && (
              <div className="card p-6">
                <h2 className="display text-3xl">A realistic win</h2>
                <p className="mt-3">
                  Savings of {money(report.monthlySavings)} a month are worth a quick test: try the recommended model
                  on a sample of your real requests, check quality, then switch the lines that hold up.
                </p>
              </div>
            )}
            <div className="card p-6">
              <h2 className="display text-2xl">Read this before you switch</h2>
              <ul className="mt-3 list-disc space-y-1 pl-5">
                <li>Estimates use published list prices. Your invoice can differ.</li>
                <li>Quality tiers are our judgement, with sources on the methodology page. Test on your own data.</li>
                <li>
                  Caching assumes {pct(ASSUMPTIONS.cacheHitRate)} of the repeated prefix hits the cache; routing assumes a
                  conservative share of easy traffic per task.
                </li>
              </ul>
              <p className="mt-3">
                <Link href="/methodology" className="font-bold underline underline-offset-4">
                  Full methodology and sources
                </Link>
              </p>
            </div>
          </div>
        </div>
      </section>

      <Wave from="cool" to="warm" flip />

      {/* ---------- per-line breakdown (warm) ---------- */}
      <section className="theme-warm py-12">
        <div className="mx-auto max-w-6xl px-5">
          <h2 className="display text-4xl sm:text-5xl">Line by line</h2>
          <div className="mt-8 grid gap-8">
            {report.lines.map((l, i) => (
              <LineCard key={i} index={i} result={l} />
            ))}
          </div>
        </div>
      </section>

      <Wave from="warm" to="cool" />

      {/* ---------- save (cool) ---------- */}
      <section id="save" className="theme-cool scroll-mt-4 py-12">
        <div className="mx-auto grid max-w-6xl items-start gap-8 px-5 lg:grid-cols-[1fr_1.1fr]">
          <div>
            <h2 className="display text-4xl sm:text-5xl">
              Keep it, <span className="marker">share</span> it
            </h2>
            <p className="mt-4 max-w-md">
              This page has its own public link with a preview image, so you can drop it in Slack, a tweet or a
              budget doc. Only models, volumes and savings are on it.
            </p>
          </div>
          <LeadForm reportId={id} verdict={honestLow ? "low" : verdict} />
        </div>
        <p className="mx-auto mt-10 max-w-6xl px-5 text-sm">
          Tokentrim is a demo built for a hiring assignment; Meterline is a fictional company.
        </p>
      </section>
    </>
  );
}

function Stat({ label, value, unit, strong }: { label: string; value: string; unit: string; strong?: boolean }) {
  return (
    <div className={`card p-5 ${strong ? "bg-[var(--cool)] !text-[var(--warm)]" : ""}`}>
      <dt className="font-extrabold uppercase tracking-wide text-sm">{label}</dt>
      <dd className="display mt-2 text-5xl sm:text-6xl">{value}</dd>
      <dd className="mt-1 font-bold">{unit}</dd>
    </div>
  );
}

function LineCard({ index, result: r }: { index: number; result: LineResult }) {
  const cur = getModel(r.currentId)!;
  const rec = getModel(r.recommendedId)!;
  const route = r.routeToId ? getModel(r.routeToId)! : null;
  const l = r.line;
  const name = l.label || `Workload ${index + 1}`;
  const stages = [
    ["Now", r.stages.current],
    [LEVER_LABELS.downgrade, r.stages.downgrade],
    [LEVER_LABELS.routing, r.stages.routing],
    [LEVER_LABELS.caching, r.stages.caching],
    [LEVER_LABELS.batch, r.stages.batch],
    [LEVER_LABELS.commit, r.stages.commit],
  ] as const;

  return (
    <article className="card p-5 sm:p-7" aria-labelledby={`line-${index}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h3 id={`line-${index}`} className="display text-3xl">
            {name}
          </h3>
          <p className="hint mt-1">
            {TASK_LABELS[l.task]} · {compactNumber(l.requestsPerMonth)} requests/mo · {compactNumber(l.inputTokens)} in /{" "}
            {compactNumber(l.outputTokens)} out tokens · {QUALITY_LABELS[l.quality].toLowerCase()}
          </p>
        </div>
        <p className="badge">{r.totalSavings > 0.005 ? `Save ${money(r.totalSavings)}/mo` : "No savings found"}</p>
      </div>

      <div className="mt-5 grid items-center gap-3 sm:grid-cols-[1fr_auto_1fr]">
        <div className="rounded-xl border-2 border-[var(--cool)] bg-white p-4">
          <p className="hint font-bold uppercase">Today</p>
          <p className="text-xl font-extrabold">{cur.name}</p>
          <p className="display text-4xl">{money(r.stages.current)}</p>
          <p className="hint">per month</p>
        </div>
        <p aria-hidden="true" className="display text-4xl text-center sm:rotate-0 rotate-90">
          →
        </p>
        <div className="rounded-xl border-2 border-[var(--cool)] bg-[var(--cool)] p-4 text-[var(--warm)]">
          <p className="text-xs font-bold uppercase">Recommended</p>
          <p className="text-xl font-extrabold">
            {rec.name}
            {route && <span className="font-bold"> + {Math.round(r.routeShare * 100)}% to {route.name}</span>}
          </p>
          <p className="display text-4xl">{money(r.stages.commit)}</p>
          <p className="text-xs">per month incl. Meterline&apos;s {Math.round(ASSUMPTIONS.commitDiscount * 100)}% discount</p>
        </div>
      </div>

      <p className="mt-4 text-lg font-bold">{r.reason}</p>
      {r.notes.map((n) => (
        <p key={n} className="mt-2 hint font-bold">
          Note: {n}
        </p>
      ))}

      <details className="mt-5">
        <summary className="cursor-pointer font-extrabold underline underline-offset-4">How the cost falls, step by step</summary>
        <ol className="mt-3 grid gap-1">
          {stages.map(([label, v], i) => (
            <li key={label} className="flex justify-between gap-4 border-b border-[var(--line)] py-1">
              <span>{i === 0 ? label : `After ${label.toLowerCase()}`}</span>
              <span className="font-black tabular-nums">{money(v)}/mo</span>
            </li>
          ))}
        </ol>
      </details>

      <div className="mt-6 overflow-x-auto">
        <table className="w-full min-w-[680px] border-collapse text-left text-sm">
          <caption className="mb-2 text-left font-extrabold">Top options that meet your quality bar</caption>
          <thead>
            <tr className="border-b-2 border-[var(--cool)]">
              <th scope="col" className="py-2 pr-3">Model</th>
              <th scope="col" className="py-2 pr-3">Price per 1M in / out</th>
              <th scope="col" className="py-2 pr-3">Tier</th>
              <th scope="col" className="py-2 pr-3">List cost</th>
              <th scope="col" className="py-2 pr-3">With cache + batch</th>
              <th scope="col" className="py-2">Trade-off</th>
            </tr>
          </thead>
          <tbody>
            {r.options.map((o) => {
              const m = getModel(o.modelId)!;
              return (
                <tr key={o.modelId} className="border-b border-[var(--line)] align-top">
                  <th scope="row" className="py-2 pr-3 font-extrabold">
                    {m.name}
                    {o.isRecommended && <span className="badge ml-2">pick</span>}
                    {o.isCurrent && <span className="ml-2 hint">(current)</span>}
                  </th>
                  <td className="py-2 pr-3 tabular-nums">
                    ${m.price.input} / ${m.price.output}
                  </td>
                  <td className="py-2 pr-3">{o.tier} of 3</td>
                  <td className="py-2 pr-3 tabular-nums">{money(o.listCost)}</td>
                  <td className="py-2 pr-3 tabular-nums">{money(o.leveredCost)}</td>
                  <td className="py-2">{o.tradeoff}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </article>
  );
}
