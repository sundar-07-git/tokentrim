import Link from "next/link";
import Calculator from "@/components/Calculator";
import Wave, { Star } from "@/components/Wave";
import { analyse } from "@/lib/engine";
import { money, pctSaved } from "@/lib/format";
import { MODELS } from "@/lib/models";
import { PROVIDERS, type Workload } from "@/lib/types";

/** Fixed example used for the hero card; the figures are computed, never typed in. */
const EXAMPLE: Workload = {
  lines: [
    { label: "Support bot", modelId: "gpt-6.3-astra", requestsPerMonth: 40_000, inputTokens: 3500, outputTokens: 350, task: "chat", quality: "good", prefixShare: 0.7, batchShare: 0 },
    { label: "Ticket tagging", modelId: "gpt-6.3-astra", requestsPerMonth: 6_000_000, inputTokens: 600, outputTokens: 20, task: "classification", quality: "cheapest", prefixShare: 0.5, batchShare: 1 },
  ],
};
const example = analyse(EXAMPLE);

const TICKER = ["downgrade the model", "cache the prefix", "batch the night jobs", "route the easy half", "keep the quality bar"];

const FAQ: [string, string][] = [
  [
    "Is my data stored?",
    "Your workload lines (models, volumes, token sizes) are stored under a random link id so the share page works. Your email, company and role are stored separately and only if you submit the save form; they never appear on the public page. If you use the plain-English box, your description is sent to Google's Gemini API to extract the fields and we do not store the text. For rate limiting we keep a salted hash of your IP, not the IP itself.",
  ],
  [
    "How accurate is this?",
    "It is an estimate. Prices come from each provider's official page (checked 2026-12-16) and the maths is deterministic code you can read. The quality tiers that decide which cheaper model is acceptable are our own judgement, so test a recommended model on your own data before you switch.",
  ],
  [
    "Why is AI only used for the plain-English box?",
    "Costs and recommendations must be checkable, so no AI touches them. The AI only turns your description into form fields, marks what it guessed, and you review and edit everything before anything is calculated. If it fails, the manual form works the same.",
  ],
  [
    "What if I am already efficient?",
    "We say so. If the setup is already efficient or the saving is under $50 a month, the report tells you honestly and offers a price-drop alert instead of a sales call.",
  ],
  [
    "Where does the 20% Meterline discount come from?",
    "We assume a flat 20% off list price for committed capacity so you can see what it adds on top of the other levers. A real quote depends on your volume and terms.",
  ],
];

export default function Home() {
  return (
    <>
      {/* ---------- hero (warm) ---------- */}
      <section className="theme-warm dots relative overflow-hidden">
        <Star className="float absolute right-[8%] top-10 hidden text-[var(--accent)] sm:block" size={54} />
        <Star className="float absolute bottom-16 left-[4%] hidden text-[var(--cool)] sm:block" size={34} />
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 pb-16 pt-10 lg:grid-cols-[1.3fr_1fr]">
          <div>
            <p className="badge rise">Free · no login · takes 2 minutes</p>
            <h1 className="display rise-2 mt-5 text-5xl sm:text-7xl">
              Your LLM bill, <span className="marker">trimmed</span>.
            </h1>
            <p className="rise-3 mt-6 max-w-xl text-lg sm:text-xl">
              Find out which cheaper model, cache, batch and routing moves would cut your LLM API bill. Free, no login,
              priced from official pages.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <a href="#calculator" className="btn text-lg">
                Trim my bill
              </a>
              <Link href="/methodology" className="btn btn-ghost text-lg">
                See how we calculate
              </Link>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-sm">
            <div className="card p-6">
              <p className="hint font-bold uppercase tracking-wide">Example report</p>
              <p className="mt-2 text-sm">Support bot + nightly ticket tagging, everything on a flagship model</p>
              <p className="display mt-4 text-6xl">
                <span className="marker">-{pctSaved(example.savingsPct)}</span>
              </p>
              <p className="mt-3 text-sm">
                {money(example.currentMonthly)} a month down to {money(example.optimisedMonthly)}, computed by our engine
                from the example workload. Your numbers will differ, and we say so when there is little to save.
              </p>
            </div>
            <svg
              aria-hidden="true"
              viewBox="0 0 120 120"
              className="spin-slow absolute -right-3 -top-12 h-24 w-24 sm:-right-8 sm:-top-14 sm:h-28 sm:w-28"
            >
              <defs>
                <path id="circ" d="M60 60 m-44 0 a44 44 0 1 1 88 0 a44 44 0 1 1 -88 0" />
              </defs>
              <circle cx="60" cy="60" r="58" fill="var(--accent)" />
              <text fill="var(--on-accent)" fontSize="11.5" fontWeight="800" letterSpacing="2">
                <textPath href="#circ">PRICES FROM OFFICIAL PAGES · NO GUESSWORK ·</textPath>
              </text>
            </svg>
          </div>
        </div>
      </section>

      {/* ticker band in the accent colour */}
      <div aria-hidden="true" className="-rotate-1 overflow-hidden bg-[var(--accent)] py-3 text-[var(--on-accent)]">
        <div className="ticker-track display text-xl">
          {[...TICKER, ...TICKER, ...TICKER, ...TICKER].map((t, i) => (
            <span key={i} className="mx-6 whitespace-nowrap">
              {t} <Star className="mx-2 inline-block" size={16} />
            </span>
          ))}
        </div>
      </div>

      <Wave from="warm" to="cool" />

      {/* ---------- calculator (cool) ---------- */}
      <section id="calculator" className="theme-cool scroll-mt-4 py-12">
        <div className="mx-auto max-w-5xl px-5 pb-8">
          <h2 className="display text-4xl sm:text-6xl">
            Start with <span className="marker">your</span> numbers
          </h2>
        </div>
        <Calculator />
      </section>

      <Wave from="cool" to="warm" flip />

      {/* ---------- how it works (warm) ---------- */}
      <section className="theme-warm py-14">
        <div className="mx-auto max-w-6xl px-5">
          <h2 className="display text-4xl sm:text-5xl">
            Maths you can <span className="marker">check</span>
          </h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {[
              ["1", "Tell us the workload", "Model, volume, token sizes, task and quality bar. Or describe it in words and review what the AI extracted."],
              ["2", "Deterministic engine", `No AI in the maths. ${MODELS.length} models across ${PROVIDERS.length} providers, every price traced to an official page, levers applied in a fixed order so savings are never double counted.`],
              ["3", "Share or save it", "Each report has its own public link with a preview image. Your email is only asked for after you see results, and never appears on the public page."],
            ].map(([n, h, p]) => (
              <article key={n} className="card p-6">
                <p className="display text-5xl text-[var(--accent)]" aria-hidden="true">
                  {n}
                </p>
                <h3 className="mt-2 text-xl font-extrabold">{h}</h3>
                <p className="mt-2">{p}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <Wave from="warm" to="cool" />

      <section className="theme-cool py-14" aria-labelledby="faq-h">
        <div className="mx-auto max-w-3xl px-5">
          <h2 id="faq-h" className="display text-4xl sm:text-5xl">
            Questions, <span className="marker">answered</span>
          </h2>
          <div className="mt-8 space-y-3">
            {FAQ.map(([q, a]) => (
              <details key={q} className="card group p-5">
                <summary className="cursor-pointer text-lg font-extrabold">{q}</summary>
                <p className="mt-3">{a}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      <footer className="theme-cool overflow-hidden px-5 pt-12">
        <div className="mx-auto max-w-6xl">
          <p className="max-w-2xl">
            Tokentrim is built for engineers and founders who run LLM workloads. Recommendations are estimates from
            published list prices and our own tier judgements, not a guarantee. Always test a cheaper model on your own
            data before you switch.
          </p>
          <p className="mt-3 text-sm">
            <Link href="/methodology" className="underline underline-offset-4">
              Methodology, sources and assumptions
            </Link>
          </p>
          <p aria-hidden="true" className="display -mb-3 mt-8 select-none whitespace-nowrap text-[22vw] leading-[0.8] opacity-95 sm:text-[17vw]">
            tokentrim
          </p>
        </div>
      </footer>
    </>
  );
}
