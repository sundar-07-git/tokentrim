import { cleanEnv } from "./env";
import { Resend } from "resend";

export function siteUrl(): string {
  const explicit = cleanEnv("NEXT_PUBLIC_SITE_URL");
  if (explicit) return explicit.replace(/\/$/, "");
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  return vercel ? `https://${vercel}` : "http://localhost:3000";
}

const escapeHtml = (s: string) =>
  s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);

/** Sends the saved-report email. Best effort: a failure never blocks the lead from being stored. */
export async function sendReportEmail(to: string, reportId: string, annualSavings: number, optedAlerts: boolean): Promise<boolean> {
  const key = cleanEnv("RESEND_API_KEY");
  if (!key) return false;
  const link = `${siteUrl()}/r/${reportId}`;
  const money = `$${Math.round(annualSavings).toLocaleString("en-US")}`;
  try {
    const resend = new Resend(key);
    const { error } = await resend.emails.send({
      from: process.env.RESEND_FROM ?? "Tokentrim <onboarding@resend.dev>",
      to,
      subject: `Your Tokentrim report: ${money} possible savings a year`,
      html: `<div style="font-family:system-ui,sans-serif;max-width:480px;margin:auto;color:#0b3d3a">
        <h1 style="margin:0 0 8px">Your LLM cost report</h1>
        <p>Potential savings: <strong>${escapeHtml(money)}</strong> a year.</p>
        <p><a href="${escapeHtml(link)}" style="display:inline-block;background:#e11d63;color:#fff;padding:12px 18px;border-radius:8px;text-decoration:none;font-weight:700">Open your report</a></p>
        <p style="font-size:13px;color:#4b6663">${optedAlerts ? "You asked us to tell you when prices change for your stack. " : ""}Prices come from each provider's official pricing page. Link: ${escapeHtml(link)}</p>
      </div>`,
    });
    return !error;
  } catch {
    return false;
  }
}
