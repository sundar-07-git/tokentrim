import { describe, expect, it } from "vitest";
import { INTAKE_SYSTEM_PROMPT, extractJson, parseIntake } from "@/lib/intake";
import { MODELS } from "@/lib/models";

const valid = {
  label: "Support bot",
  modelId: "gpt-6.3-astra",
  requestsPerMonth: 40000,
  inputTokens: 3000,
  outputTokens: 400,
  task: "chat",
  quality: "good",
  prefixShare: 0.6,
  batchShare: 0,
  inferred: ["inputTokens", "outputTokens", "prefixShare"],
};

describe("plain-English intake validation", () => {
  it("accepts a well-formed LLM answer and keeps the inferred markers", () => {
    const r = parseIntake({ lines: [valid] });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.lines[0].inferred).toEqual(["inputTokens", "outputTokens", "prefixShare"]);
      expect(r.warnings).toHaveLength(0);
    }
  });

  it("blanks an unknown model id and marks it inferred instead of trusting the LLM", () => {
    const r = parseIntake({ lines: [{ ...valid, modelId: "gpt-4-turbo-hallucinated" }] });
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.lines[0].modelId).toBe("");
      expect(r.lines[0].inferred).toContain("modelId");
      expect(r.warnings[0]).toMatch(/pick one/);
    }
  });

  it.each([
    ["percentage instead of fraction", { ...valid, prefixShare: 60 }],
    ["negative tokens", { ...valid, inputTokens: -5 }],
    ["numbers as strings", { ...valid, requestsPerMonth: "40000" }],
    ["unknown task", { ...valid, task: "poetry" }],
    ["unknown inferred field", { ...valid, inferred: ["colour"] }],
  ])("rejects bad output: %s", (_name, line) => {
    expect(parseIntake({ lines: [line] }).ok).toBe(false);
  });

  it("rejects an empty or oversized lines array and non-objects", () => {
    expect(parseIntake({ lines: [] }).ok).toBe(false);
    expect(parseIntake({ lines: Array(9).fill(valid) }).ok).toBe(false);
    expect(parseIntake("nonsense").ok).toBe(false);
    expect(parseIntake(null).ok).toBe(false);
  });

  it("extracts JSON even when the model wraps it in code fences", () => {
    expect(extractJson('```json\n{"lines":[]}\n```')).toEqual({ lines: [] });
    expect(() => extractJson("not json")).toThrow();
  });

  it("keeps the prompt in sync with the model catalogue", () => {
    for (const m of MODELS) expect(INTAKE_SYSTEM_PROMPT).toContain(m.id);
  });
});
