import { cleanEnv } from "@/lib/env";
import { NextResponse } from "next/server";
import {
  INTAKE_RESPONSE_SCHEMA,
  INTAKE_SYSTEM_PROMPT,
  MAX_DESCRIPTION_CHARS,
  extractJson,
  parseIntake,
} from "@/lib/intake";
import { MAX_OUTPUT_TOKENS, rateLimit, reserveLlmBudget } from "@/lib/guard";

export const maxDuration = 20;

const TIMEOUT_MS = 12_000;

/** Every failure path answers with `fallback: true` so the UI drops to the manual form. */
const fallback = (message: string, status = 200) =>
  NextResponse.json({ ok: false, fallback: true, message }, { status });

export async function POST(req: Request) {
  // 1. Rate limit per IP (8 intake calls per hour).
  if (!(await rateLimit(req, "intake", 8, 3600))) {
    return fallback("You have used the AI helper a lot in the last hour. Please use the manual form for now.", 429);
  }

  // 2. Input validation and hard length cap.
  const body = (await req.json().catch(() => null)) as { description?: unknown } | null;
  const description = typeof body?.description === "string" ? body.description.trim() : "";
  if (description.length < 10) return fallback("Please describe your workload in a sentence or two.", 400);
  if (description.length > MAX_DESCRIPTION_CHARS) {
    return fallback(`That description is too long (limit ${MAX_DESCRIPTION_CHARS} characters). Shorten it or use the manual form.`, 413);
  }

  const key = cleanEnv("GEMINI_API_KEY");
  if (!key) return fallback("The AI helper is switched off right now. The manual form works the same.");

  // 3. Hard daily spend cap: reserve budget BEFORE calling the model.
  const wrapped = `<description>\n${description}\n</description>`;
  if (!(await reserveLlmBudget(INTAKE_SYSTEM_PROMPT.length + wrapped.length))) {
    return fallback("The free AI helper has reached its daily limit. Please use the manual form, it gives the same result.", 503);
  }

  // 4. Call the model with structured output and a timeout.
  const model = process.env.GEMINI_MODEL ?? "gemini-3.1-flash-lite";
  try {
    const res = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
      method: "POST",
      headers: { "content-type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: INTAKE_SYSTEM_PROMPT }] },
        contents: [{ role: "user", parts: [{ text: wrapped }] }],
        generationConfig: {
          responseMimeType: "application/json",
          responseSchema: INTAKE_RESPONSE_SCHEMA,
          temperature: 0,
          maxOutputTokens: MAX_OUTPUT_TOKENS,
        },
      }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok) {
      // Log only the HTTP status and Google's error status word, never the body or key.
      const err = (await res.json().catch(() => null)) as { error?: { status?: string } } | null;
      console.error("gemini call failed:", res.status, err?.error?.status ?? "unknown");
      // TEMPORARY DIAGNOSTIC (removed after launch checks): which models can this key use?
      let debug = `gemini ${res.status} ${err?.error?.status ?? ""} model=${model}`;
      if (res.status === 404) {
        const list = await fetch("https://generativelanguage.googleapis.com/v1beta/models?pageSize=100", { headers: { "x-goog-api-key": key } })
          .then((r) => r.json())
          .catch(() => null);
        debug += " available=" + ((list?.models ?? []).map((m: { name: string }) => m.name.replace("models/", "")).filter((n: string) => /flash|pro/.test(n)).slice(0, 30).join(","));
      }
      return NextResponse.json({ ok: false, fallback: true, message: "The AI helper is unavailable right now. Please fill in the form manually.", debug });
      return fallback("The AI helper is unavailable right now. Please fill in the form manually.");
    }

    const data = (await res.json()) as { candidates?: { content?: { parts?: { text?: string }[] } }[] };
    const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
    if (!text) return fallback("The AI helper returned nothing usable. Please fill in the form manually.");

    // 5. Never trust the model: validate against the schema in code.
    const result = parseIntake(extractJson(text));
    if (!result.ok) return fallback("The AI helper's answer did not pass our checks. Please fill in the form manually.");
    return NextResponse.json({ ok: true, lines: result.lines, warnings: result.warnings });
  } catch {
    return fallback("The AI helper timed out or sent invalid data. Please fill in the form manually.");
  }
}
