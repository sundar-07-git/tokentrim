export function money(n: number): string {
  const v = Math.abs(n);
  if (v >= 1000) return `${n < 0 ? "-" : ""}$${Math.round(v).toLocaleString("en-US")}`;
  if (v >= 100) return `${n < 0 ? "-" : ""}$${Math.round(v)}`;
  return `${n < 0 ? "-" : ""}$${v.toFixed(2)}`;
}

/** Big headline figure: $1.2M, $48k, $950. */
export function moneyBig(n: number): string {
  const v = Math.abs(n);
  if (v >= 1_000_000) return `$${(v / 1_000_000).toFixed(v >= 10_000_000 ? 0 : 1)}M`;
  if (v >= 10_000) return `$${Math.round(v / 1000)}k`;
  if (v >= 1000) return `$${(v / 1000).toFixed(1)}k`;
  return `$${Math.round(v).toLocaleString("en-US")}`;
}

export const pct = (n: number) => `${Math.round(n * 100)}%`;

export const compactNumber = (n: number) =>
  new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 }).format(n);

/** Share saved, as a whole percent that never rounds up to a claim of 100% unless it truly is. */
export const pctSaved = (n: number) => (n >= 1 ? "100%" : `${Math.min(99, Math.round(n * 100))}%`);
