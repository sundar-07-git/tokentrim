import { analyse, type Report } from "./engine";
import { getModel } from "./models";
import { getReportLines } from "./store";
import { workloadSchema } from "./types";

/**
 * Loads a stored workload and recomputes the report. Only the workload (models, volumes, tokens)
 * is stored with a report: email and company live in a separate table and can never leak here.
 * Recomputing means public links always use the current price catalogue.
 */
export async function loadReport(id: string): Promise<Report | null> {
  const lines = await getReportLines(id);
  if (!lines) return null;
  const parsed = workloadSchema.safeParse({ lines });
  if (!parsed.success || parsed.data.lines.some((l) => !getModel(l.modelId))) return null;
  return analyse(parsed.data);
}
