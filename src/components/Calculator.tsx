"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import { MAX_DESCRIPTION_CHARS, type InferableField, type IntakeLine } from "@/lib/intake";
import { MODELS, modelsByProvider } from "@/lib/models";
import {
  PROVIDERS,
  QUALITY,
  QUALITY_LABELS,
  TASKS,
  TASK_LABELS,
  lineSchema,
  type Quality,
  type Task,
} from "@/lib/types";

/** Form values are strings so people can clear and retype a field. Percentages are 0-100 here. */
interface FormLine {
  key: string;
  label: string;
  modelId: string;
  requestsPerMonth: string;
  inputTokens: string;
  outputTokens: string;
  task: Task;
  quality: Quality;
  prefixPct: string;
  batchPct: string;
  inferred: InferableField[];
}

const STORAGE_KEY = "tokentrim:form:v1";
const MAX_LINES = 8;

let counter = 0;
const newKey = () => `l${Date.now().toString(36)}${counter++}`;

const blankLine = (): FormLine => ({
  key: newKey(),
  label: "",
  modelId: "gpt-6.3-astra",
  requestsPerMonth: "100000",
  inputTokens: "1500",
  outputTokens: "300",
  task: "chat",
  quality: "good",
  prefixPct: "40",
  batchPct: "0",
  inferred: [],
});

const EXAMPLE_TEXT =
  "We run a support bot on GPT-4-class models, about 40k chats a month, long system prompt, and a nightly job that tags 200k tickets.";

function fromIntake(l: IntakeLine): FormLine {
  return {
    key: newKey(),
    label: l.label,
    modelId: l.modelId,
    requestsPerMonth: String(Math.round(l.requestsPerMonth)),
    inputTokens: String(Math.round(l.inputTokens)),
    outputTokens: String(Math.round(l.outputTokens)),
    task: l.task,
    quality: l.quality,
    prefixPct: String(Math.round(l.prefixShare * 100)),
    batchPct: String(Math.round(l.batchShare * 100)),
    inferred: l.inferred,
  };
}

function toWorkloadLine(l: FormLine) {
  return {
    label: l.label,
    modelId: l.modelId,
    requestsPerMonth: Number(l.requestsPerMonth),
    inputTokens: Number(l.inputTokens),
    outputTokens: Number(l.outputTokens),
    task: l.task,
    quality: l.quality,
    prefixShare: Number(l.prefixPct) / 100,
    batchShare: Number(l.batchPct) / 100,
  };
}

const FIELD_FOR: Record<InferableField, keyof FormLine> = {
  modelId: "modelId",
  requestsPerMonth: "requestsPerMonth",
  inputTokens: "inputTokens",
  outputTokens: "outputTokens",
  task: "task",
  quality: "quality",
  prefixShare: "prefixPct",
  batchShare: "batchPct",
};

interface Saved {
  lines: FormLine[];
  description: string;
}

const noopSubscribe = () => () => {};
function readSaved(): string | null {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null; // private mode or storage blocked
  }
}
function parseSaved(raw: string | null): Saved | null {
  if (!raw) return null;
  try {
    const saved = JSON.parse(raw) as Partial<Saved>;
    if (!Array.isArray(saved.lines) || saved.lines.length === 0) return null;
    return {
      lines: saved.lines.slice(0, MAX_LINES),
      description: typeof saved.description === "string" ? saved.description.slice(0, MAX_DESCRIPTION_CHARS) : "",
    };
  } catch {
    return null;
  }
}

/**
 * Wrapper that reads the saved form from localStorage without mismatching server-rendered HTML:
 * the first (server and hydration) render uses defaults and never writes; once hydrated we
 * remount the form with whatever was saved, and only then start persisting.
 */
export default function Calculator() {
  const hydrated = useSyncExternalStore(noopSubscribe, () => true, () => false);
  const raw = useSyncExternalStore(noopSubscribe, readSaved, () => null);
  return (
    <CalculatorForm key={hydrated ? "client" : "server"} initial={hydrated ? parseSaved(raw) : null} persist={hydrated} />
  );
}

function CalculatorForm({ initial, persist }: { initial: Saved | null; persist: boolean }) {
  const router = useRouter();
  const [lines, setLines] = useState<FormLine[]>(() => initial?.lines ?? [blankLine()]);
  const [description, setDescription] = useState(() => initial?.description ?? "");
  const [aiBusy, setAiBusy] = useState(false);
  const [notice, setNotice] = useState<{ kind: "info" | "warn" | "error"; text: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const reviewRef = useRef<HTMLElement>(null);

  // Save on every change so a reload never loses the form.
  useEffect(() => {
    if (!persist) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ lines, description }));
    } catch {
      /* storage unavailable */
    }
  }, [lines, description, persist]);

  const grouped = useMemo(() => modelsByProvider(), []);

  const errors = useMemo(
    () =>
      lines.map((l) => {
        if (!l.modelId) return "Pick a model";
        const r = lineSchema.safeParse(toWorkloadLine(l));
        if (r.success) return null;
        const i = r.error.issues[0];
        return `${String(i.path[0])}: ${i.message}`;
      }),
    [lines],
  );
  const valid = errors.every((e) => e === null);

  function update(key: string, patch: Partial<FormLine>) {
    setLines((prev) =>
      prev.map((l) => {
        if (l.key !== key) return l;
        const next = { ...l, ...patch };
        // Editing a guessed field means the user has confirmed it: drop the "guessed" marker.
        const edited = Object.keys(patch);
        next.inferred = l.inferred.filter((f) => !edited.includes(FIELD_FOR[f]));
        return next;
      }),
    );
  }

  async function runAi() {
    setAiBusy(true);
    setNotice(null);
    try {
      const res = await fetch("/api/intake", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ description }),
      });
      const data = (await res.json()) as
        | { ok: true; lines: IntakeLine[]; warnings: string[] }
        | { ok: false; message: string };
      if (data.ok) {
        setLines(data.lines.map(fromIntake));
        setNotice({
          kind: data.warnings.length ? "warn" : "info",
          text: `Review the values below, then press Calculate. Anything marked "guessed" was inferred by AI, so edit it if it is off. ${data.warnings.join(" ")}`,
        });
        setTimeout(() => reviewRef.current?.scrollIntoView({ behavior: "smooth", block: "start" }), 50);
      } else {
        setNotice({ kind: "error", text: `${data.message} The manual form below works exactly the same.` });
      }
    } catch {
      setNotice({ kind: "error", text: "Could not reach the AI helper. The manual form below works exactly the same." });
    } finally {
      setAiBusy(false);
    }
  }

  async function calculate() {
    if (!valid) return;
    setSubmitting(true);
    setNotice(null);
    try {
      const res = await fetch("/api/report", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ lines: lines.map(toWorkloadLine) }),
      });
      const data = (await res.json()) as { id?: string; error?: string };
      if (!res.ok || !data.id) {
        setNotice({ kind: "error", text: data.error ?? "Something went wrong. Please try again." });
        setSubmitting(false);
        return;
      }
      router.push(`/r/${data.id}`);
    } catch {
      setNotice({ kind: "error", text: "Network problem. Please try again." });
      setSubmitting(false);
    }
  }

  const overLimit = description.length > MAX_DESCRIPTION_CHARS;

  return (
    <div className="mx-auto max-w-5xl px-5">
      {/* ---------- plain-English intake ---------- */}
      <section aria-labelledby="describe-h" className="card p-5 sm:p-7">
        <h2 id="describe-h" className="display text-3xl sm:text-4xl">
          Describe it in <span className="marker">plain English</span>
        </h2>
        <p className="mt-3 max-w-2xl">
          Not sure about token counts? Write what you run and an AI helper fills in the form. You review and edit every
          value before anything is calculated.
        </p>
        <label htmlFor="desc" className="label mt-5">
          Your workload
        </label>
        <textarea
          id="desc"
          className="field min-h-28"
          rows={4}
          value={description}
          maxLength={MAX_DESCRIPTION_CHARS + 200}
          onChange={(e) => setDescription(e.target.value)}
          placeholder={EXAMPLE_TEXT}
          aria-describedby="desc-hint"
        />
        <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
          <p id="desc-hint" className={`hint ${overLimit ? "font-bold" : ""}`}>
            {description.length}/{MAX_DESCRIPTION_CHARS} characters. Don&apos;t paste secrets or customer data.
          </p>
          <div className="flex flex-wrap gap-3">
            <button type="button" className="btn btn-ghost" onClick={() => setDescription(EXAMPLE_TEXT)}>
              Use the example
            </button>
            <button
              type="button"
              className="btn"
              onClick={runAi}
              disabled={aiBusy || description.trim().length < 10 || overLimit}
            >
              {aiBusy ? "Reading…" : "Fill the form for me"}
            </button>
          </div>
        </div>
      </section>

      <div aria-live="polite" className="mt-5 min-h-6">
        {notice && (
          <p
            role={notice.kind === "error" ? "alert" : "status"}
            className={`card px-4 py-3 font-bold ${notice.kind === "error" ? "border-dashed" : ""}`}
          >
            {notice.text}
          </p>
        )}
      </div>

      {/* ---------- manual / review form ---------- */}
      <section ref={reviewRef} aria-labelledby="lines-h" className="mt-6 scroll-mt-6">
        <h2 id="lines-h" className="display text-3xl sm:text-4xl">
          Or fill in the numbers
        </h2>
        <p className="mt-2 max-w-2xl">
          One block per workload, for example a chat assistant on one model and a nightly job on another. Your entries
          are saved in this browser, so a reload won&apos;t lose them.
        </p>

        <div className="mt-6 grid gap-6">
          {lines.map((l, idx) => {
            const g = (f: InferableField) => l.inferred.includes(f);
            const Guess = ({ f }: { f: InferableField }) =>
              g(f) ? <span className="badge ml-2 align-middle">guessed</span> : null;
            return (
              <fieldset key={l.key} className="card p-5 sm:p-6" aria-label={`Workload ${idx + 1}`}>
                <legend className="sr-only">Workload {idx + 1}</legend>
                <div className="flex items-center justify-between gap-3">
                  <div className="flex-1">
                    <label htmlFor={`label-${l.key}`} className="label">
                      Name this workload (optional)
                    </label>
                    <input
                      id={`label-${l.key}`}
                      className="field"
                      value={l.label}
                      maxLength={80}
                      onChange={(e) => update(l.key, { label: e.target.value })}
                      placeholder={`Workload ${idx + 1}`}
                    />
                  </div>
                  {lines.length > 1 && (
                    <button
                      type="button"
                      className="btn btn-ghost mt-6"
                      onClick={() => setLines((p) => p.filter((x) => x.key !== l.key))}
                      aria-label={`Remove workload ${idx + 1}`}
                    >
                      Remove
                    </button>
                  )}
                </div>

                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label htmlFor={`model-${l.key}`} className="label">
                      Model you use today
                      <Guess f="modelId" />
                    </label>
                    <select
                      id={`model-${l.key}`}
                      className="field"
                      value={l.modelId}
                      onChange={(e) => update(l.key, { modelId: e.target.value })}
                    >
                      {l.modelId === "" && <option value="">Choose a model…</option>}
                      {PROVIDERS.map((p) => (
                        <optgroup key={p} label={p}>
                          {grouped[p]?.map((m) => (
                            <option key={m.id} value={m.id}>
                              {m.name}
                            </option>
                          ))}
                        </optgroup>
                      ))}
                    </select>
                  </div>

                  <NumberField
                    id={`req-${l.key}`}
                    label="Requests per month"
                    value={l.requestsPerMonth}
                    guessed={g("requestsPerMonth")}
                    onChange={(v) => update(l.key, { requestsPerMonth: v })}
                  />
                  <div>
                    <label htmlFor={`task-${l.key}`} className="label">
                      Task type
                      <Guess f="task" />
                    </label>
                    <select
                      id={`task-${l.key}`}
                      className="field"
                      value={l.task}
                      onChange={(e) => update(l.key, { task: e.target.value as Task })}
                    >
                      {TASKS.map((t) => (
                        <option key={t} value={t}>
                          {TASK_LABELS[t]}
                        </option>
                      ))}
                    </select>
                  </div>

                  <NumberField
                    id={`in-${l.key}`}
                    label="Average input tokens per request"
                    hint="1 token is about ¾ of a word"
                    value={l.inputTokens}
                    guessed={g("inputTokens")}
                    onChange={(v) => update(l.key, { inputTokens: v })}
                  />
                  <NumberField
                    id={`out-${l.key}`}
                    label="Average output tokens per request"
                    value={l.outputTokens}
                    guessed={g("outputTokens")}
                    onChange={(v) => update(l.key, { outputTokens: v })}
                  />

                  <div className="sm:col-span-2">
                    <label htmlFor={`q-${l.key}`} className="label">
                      Quality requirement
                      <Guess f="quality" />
                    </label>
                    <select
                      id={`q-${l.key}`}
                      className="field"
                      value={l.quality}
                      onChange={(e) => update(l.key, { quality: e.target.value as Quality })}
                    >
                      {QUALITY.map((q) => (
                        <option key={q} value={q}>
                          {QUALITY_LABELS[q]}
                        </option>
                      ))}
                    </select>
                  </div>

                  <Slider
                    id={`prefix-${l.key}`}
                    label="Input that is a repeated prefix"
                    hint="System prompt or shared context sent unchanged every time (needed for caching)"
                    value={l.prefixPct}
                    guessed={g("prefixShare")}
                    onChange={(v) => update(l.key, { prefixPct: v })}
                  />
                  <Slider
                    id={`batch-${l.key}`}
                    label="Requests that can wait up to 24 hours"
                    hint="Nightly or offline jobs (needed for batch pricing)"
                    value={l.batchPct}
                    guessed={g("batchShare")}
                    onChange={(v) => update(l.key, { batchPct: v })}
                  />
                </div>
                {errors[idx] && (
                  <p role="alert" className="mt-4 font-bold">
                    Check this workload: {errors[idx]}
                  </p>
                )}
              </fieldset>
            );
          })}
        </div>

        <div className="mt-7 flex flex-wrap items-center gap-4">
          {lines.length < MAX_LINES && (
            <button type="button" className="btn btn-ghost" onClick={() => setLines((p) => [...p, blankLine()])}>
              + Add another workload
            </button>
          )}
          <button type="button" className="btn text-lg" onClick={calculate} disabled={!valid || submitting}>
            {submitting ? "Calculating…" : "Calculate my savings"}
          </button>
          <p className="hint">Free. No login. {MODELS.length} models from {PROVIDERS.length} providers.</p>
        </div>
      </section>
    </div>
  );
}

function NumberField(props: {
  id: string;
  label: string;
  hint?: string;
  value: string;
  guessed: boolean;
  onChange: (v: string) => void;
}) {
  return (
    <div>
      <label htmlFor={props.id} className="label">
        {props.label}
        {props.guessed && <span className="badge ml-2 align-middle">guessed</span>}
      </label>
      <input
        id={props.id}
        className="field"
        type="number"
        inputMode="numeric"
        min={1}
        value={props.value}
        onChange={(e) => props.onChange(e.target.value)}
        aria-describedby={props.hint ? `${props.id}-hint` : undefined}
      />
      {props.hint && (
        <p id={`${props.id}-hint`} className="hint mt-1">
          {props.hint}
        </p>
      )}
    </div>
  );
}

function Slider(props: {
  id: string;
  label: string;
  hint: string;
  value: string;
  guessed: boolean;
  onChange: (v: string) => void;
}) {
  return (
    <div>
      <label htmlFor={props.id} className="label">
        {props.label}: <span className="font-black">{props.value || 0}%</span>
        {props.guessed && <span className="badge ml-2 align-middle">guessed</span>}
      </label>
      <input
        id={props.id}
        type="range"
        min={0}
        max={100}
        step={5}
        value={props.value || 0}
        onChange={(e) => props.onChange(e.target.value)}
        className="h-11 w-full accent-[var(--accent)]"
        aria-describedby={`${props.id}-hint`}
      />
      <p id={`${props.id}-hint`} className="hint">
        {props.hint}
      </p>
    </div>
  );
}
