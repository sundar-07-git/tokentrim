import { NextResponse } from "next/server";
import { z } from "zod";
import { analyse } from "@/lib/engine";
import { sendReportEmail } from "@/lib/email";
import { rateLimit } from "@/lib/guard";
import { getReportLines, saveLead } from "@/lib/store";

const leadSchema = z.object({
  reportId: z.string().regex(/^[a-z0-9]{10}$/),
  email: z.string().trim().toLowerCase().email().max(254),
  company: z.string().trim().max(100).optional(),
  role: z.string().trim().max(80).optional(),
  spendBand: z.enum(["<$1k", "$1k-$10k", "$10k-$50k", "$50k+"]).optional(),
  wantsCall: z.boolean().default(false),
  priceAlerts: z.boolean().default(false),
  /** Honeypot: real users never see or fill this field. */
  website: z.string().max(200).optional(),
});

export async function POST(req: Request) {
  // Abuse protection: per-IP rate limit, strict schema and a honeypot.
  if (!(await rateLimit(req, "lead", 5, 3600))) {
    return NextResponse.json({ error: "Too many sign-ups from this network. Try again later." }, { status: 429 });
  }
  const parsed = leadSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "Please enter a valid email address." }, { status: 400 });
  const d = parsed.data;
  if (d.website) return NextResponse.json({ ok: true, emailed: false }); // bot: pretend success, store nothing

  const lines = await getReportLines(d.reportId);
  if (!lines) return NextResponse.json({ error: "That report no longer exists." }, { status: 404 });

  try {
    await saveLead({
      reportId: d.reportId,
      email: d.email,
      company: d.company,
      role: d.role,
      spendBand: d.spendBand,
      wantsCall: d.wantsCall,
      priceAlerts: d.priceAlerts,
    });
  } catch {
    return NextResponse.json({ error: "Could not save your details. Please try again." }, { status: 500 });
  }
  const report = analyse({ lines });
  const emailed = await sendReportEmail(d.email, d.reportId, report.annualSavings, d.priceAlerts);
  return NextResponse.json({ ok: true, emailed });
}
