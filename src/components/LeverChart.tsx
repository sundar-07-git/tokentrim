import { money } from "@/lib/format";
import { LEVERS, LEVER_LABELS, type Lever } from "@/lib/types";

const WHY: Record<Lever, string> = {
  downgrade: "Cheapest model that meets your quality bar",
  routing: "Easy requests go to a small model",
  caching: "Repeated prefix billed at cache rates",
  batch: "Waiting requests billed at batch rates",
  commit: "Meterline's flat 20% on what's left",
};

/** Horizontal bar chart of how much each lever contributes, in the order the levers are applied. */
export default function LeverChart({ byLever, total }: { byLever: Record<Lever, number>; total: number }) {
  const max = Math.max(...LEVERS.map((l) => byLever[l]), 1e-9);
  return (
    <figure>
      <figcaption className="sr-only">Monthly savings by lever</figcaption>
      <ol className="grid gap-4">
        {LEVERS.map((l, i) => {
          const v = byLever[l];
          const width = Math.max(v > 0.005 ? (v / max) * 100 : 0, v > 0.005 ? 2 : 0);
          return (
            <li key={l}>
              <div className="flex flex-wrap items-baseline justify-between gap-x-4">
                <span className="font-extrabold">
                  {i + 1}. {LEVER_LABELS[l]}
                  {l === "commit" && <span className="badge ml-2 align-middle">on top</span>}
                </span>
                <span className="font-black tabular-nums">
                  {v > 0.005 ? money(v) : "$0"}/mo
                  {total > 0 && v > 0.005 && <span className="ml-2 font-bold opacity-80">{v / total < 0.01 ? "<1" : Math.round((v / total) * 100)}%</span>}
                </span>
              </div>
              <div className="mt-1 h-5 rounded-full border-2 border-[var(--cool)] bg-white" aria-hidden="true">
                <div
                  className="h-full rounded-full"
                  style={{ width: `${width}%`, background: l === "commit" ? "var(--cool)" : "var(--accent)" }}
                />
              </div>
              <p className="hint mt-1">{v > 0.005 ? WHY[l] : `${WHY[l]}: nothing to save here for your workload.`}</p>
            </li>
          );
        })}
      </ol>
    </figure>
  );
}
