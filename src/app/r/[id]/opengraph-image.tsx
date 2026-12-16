import { ImageResponse } from "next/og";
import { money, moneyBig, pctSaved } from "@/lib/format";
import { loadReport } from "@/lib/report";

export const alt = "Tokentrim LLM cost report";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const WARM = "#ffe6d2";
const COOL = "#0a4d52";
const ACCENT = "#c2185b";

/** Dynamic share image. Shows models-free, identity-free numbers only: savings figure and totals. */
export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const report = await loadReport(id).catch(() => null);

  const lean = !report || report.verdict === "low" || report.alreadyEfficient;
  const headline = !report ? "Trim your LLM bill" : lean ? "Already lean" : moneyBig(report.annualSavings);
  const sub = !report
    ? "Free LLM cost optimizer"
    : lean
      ? "This setup is close to the cheapest option that meets its quality bar"
      : "possible savings per year on LLM API costs";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: WARM,
          color: COOL,
          padding: 64,
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", fontSize: 44, fontWeight: 800 }}>
          token
          <span style={{ background: ACCENT, color: "#fff", padding: "0 14px 6px", marginLeft: 4, borderRadius: 10, display: "flex" }}>
            trim
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column" }}>
          <div
            style={{
              display: "flex",
              fontSize: lean ? 150 : 230,
              fontWeight: 800,
              lineHeight: 1,
              letterSpacing: -6,
            }}
          >
            {headline}
          </div>
          <div style={{ display: "flex", fontSize: 38, fontWeight: 700, marginTop: 14, maxWidth: 900 }}>{sub}</div>
        </div>

        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", fontSize: 32, fontWeight: 700 }}>
          {report && !lean ? (
            <div style={{ display: "flex" }}>
              {money(report.currentMonthly)}/mo
              <span style={{ margin: "0 16px", color: ACCENT }}>→</span>
              {money(report.optimisedMonthly)}/mo ({pctSaved(report.savingsPct)} less)
            </div>
          ) : (
            <div style={{ display: "flex" }}>Find out what yours would be</div>
          )}
          <div style={{ display: "flex", background: COOL, color: WARM, padding: "10px 22px", borderRadius: 12 }}>
            Check yours free
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}
