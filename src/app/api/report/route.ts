import { NextResponse } from "next/server";
import { rateLimit } from "@/lib/guard";
import { getModel } from "@/lib/models";
import { saveReport } from "@/lib/store";
import { workloadSchema } from "@/lib/types";

/** Validates a workload, stores it (lines only: no email, no company) and returns the public id. */
export async function POST(req: Request) {
  if (!(await rateLimit(req, "report", 30, 3600))) {
    return NextResponse.json({ error: "Too many reports from this network. Try again in an hour." }, { status: 429 });
  }
  const body = await req.json().catch(() => null);
  const parsed = workloadSchema.safeParse(body);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return NextResponse.json({ error: `Check your inputs (${issue.path.join(".")}: ${issue.message}).` }, { status: 400 });
  }
  if (parsed.data.lines.some((l) => !getModel(l.modelId))) {
    return NextResponse.json({ error: "Pick a supported model for every line." }, { status: 400 });
  }
  try {
    const id = await saveReport(parsed.data.lines);
    return NextResponse.json({ id });
  } catch {
    return NextResponse.json({ error: "Could not save the report. Please try again." }, { status: 500 });
  }
}
