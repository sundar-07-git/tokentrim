import { z } from "zod";
import { MODELS, getModel } from "./models";
import { QUALITY, TASKS, lineSchema, type WorkloadLine } from "./types";

/** Longest plain-English description we accept (also enforced in the API route). */
export const MAX_DESCRIPTION_CHARS = 1500;

/** Fields the model may mark as guessed rather than stated by the user. */
export const INFERABLE_FIELDS = [
  "modelId",
  "requestsPerMonth",
  "inputTokens",
  "outputTokens",
  "task",
  "quality",
  "prefixShare",
  "batchShare",
] as const;
export type InferableField = (typeof INFERABLE_FIELDS)[number];

/**
 * What we ask the LLM to return. This is validated in code: the model's output is never trusted.
 * Percentages must come back as fractions (0.4, not 40); anything else is rejected, not "fixed".
 */
export const intakeLineSchema = lineSchema.extend({
  modelId: z.string().max(64),
  inferred: z.array(z.enum(INFERABLE_FIELDS)).max(INFERABLE_FIELDS.length),
});
export const intakeSchema = z.object({
  lines: z.array(intakeLineSchema).min(1).max(8),
});

export type IntakeLine = WorkloadLine & { inferred: InferableField[] };

export type IntakeResult =
  | { ok: true; lines: IntakeLine[]; warnings: string[] }
  | { ok: false; error: string };

/**
 * Validate raw LLM output. Unknown model ids are not dropped silently: the line is kept with an
 * empty modelId and the field is marked inferred, so the review screen forces the user to choose.
 */
export function parseIntake(raw: unknown): IntakeResult {
  const parsed = intakeSchema.safeParse(raw);
  if (!parsed.success) {
    const first = parsed.error.issues[0];
    return { ok: false, error: `Invalid structure at ${first.path.join(".") || "root"}: ${first.message}` };
  }
  const warnings: string[] = [];
  const lines = parsed.data.lines.map((l, i) => {
    const inferred = new Set(l.inferred);
    let modelId = l.modelId;
    if (!getModel(modelId)) {
      warnings.push(`Line ${i + 1}: we could not match a supported model, please pick one.`);
      modelId = "";
      inferred.add("modelId");
    }
    return { ...l, modelId, inferred: [...inferred] };
  });
  return { ok: true, lines, warnings };
}

/** Extract JSON from a model reply that might be wrapped in code fences. */
export function extractJson(text: string): unknown {
  const trimmed = text.trim().replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  return JSON.parse(trimmed);
}

export const INTAKE_SYSTEM_PROMPT = `You convert a plain-English description of an LLM workload into structured JSON.

Rules:
- Output only JSON matching the schema. No prose.
- One line per distinct workload (for example "support bot" and "nightly tagging job" are two lines).
- modelId must be exactly one of the supported ids below. Map vague names to the closest one (for example "GPT-4-class" -> the OpenAI flagship, "Claude" with no version -> the Anthropic mid-tier). If the user names no model, pick the provider's mid-tier if a provider is named, otherwise use "".
- task is one of: ${TASKS.join(", ")}.
- quality is one of: ${QUALITY.join(", ")}. Use "good" unless the user clearly wants top quality ("frontier") or says cost matters most ("cheapest").
- requestsPerMonth: monthly request count. Convert per-day or per-hour rates to per month (30 days).
- inputTokens / outputTokens: average tokens per request. If the user gives words, use 1 word = 1.33 tokens. If not given, estimate from the task and put the field name in "inferred".
- prefixShare: fraction (0 to 1, never a percentage) of input that is a repeated system prompt or shared context. "long system prompt" without a number: use 0.5 and mark inferred.
- batchShare: fraction (0 to 1) of requests that can wait up to 24 hours. Overnight, nightly or offline jobs: 1. Interactive traffic: 0.
- inferred: list every field you guessed instead of reading from the description. Be honest; when unsure, include the field.
- Never invent extra lines. Never output numbers as strings.

Supported modelIds:
${MODELS.map((m) => `- ${m.id} (${m.provider}, ${m.name}, ${m.rank})`).join("\n")}`;

/** JSON schema handed to Gemini's structured-output mode (a subset of OpenAPI). */
export const INTAKE_RESPONSE_SCHEMA = {
  type: "OBJECT",
  properties: {
    lines: {
      type: "ARRAY",
      items: {
        type: "OBJECT",
        properties: {
          label: { type: "STRING" },
          modelId: { type: "STRING" },
          requestsPerMonth: { type: "NUMBER" },
          inputTokens: { type: "NUMBER" },
          outputTokens: { type: "NUMBER" },
          task: { type: "STRING", enum: [...TASKS] },
          quality: { type: "STRING", enum: [...QUALITY] },
          prefixShare: { type: "NUMBER" },
          batchShare: { type: "NUMBER" },
          inferred: { type: "ARRAY", items: { type: "STRING", enum: [...INFERABLE_FIELDS] } },
        },
        required: [
          "label", "modelId", "requestsPerMonth", "inputTokens", "outputTokens",
          "task", "quality", "prefixShare", "batchShare", "inferred",
        ],
      },
    },
  },
  required: ["lines"],
} as const;
