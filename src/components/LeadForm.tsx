"use client";

import { useState } from "react";

const BANDS = ["<$1k", "$1k-$10k", "$10k-$50k", "$50k+"] as const;

export default function LeadForm({
  reportId,
  verdict,
}: {
  reportId: string;
  verdict: "high" | "mid" | "low";
}) {
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">("idle");
  const [message, setMessage] = useState("");
  const [emailed, setEmailed] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setState("busy");
    try {
      const res = await fetch("/api/lead", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          reportId,
          email: f.get("email"),
          company: f.get("company") || undefined,
          role: f.get("role") || undefined,
          spendBand: f.get("spendBand") || undefined,
          wantsCall: f.get("wantsCall") === "on",
          priceAlerts: f.get("priceAlerts") === "on",
          website: f.get("website") || undefined,
        }),
      });
      const data = (await res.json()) as { ok?: boolean; emailed?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setMessage(data.error ?? "Something went wrong. Please try again.");
        setState("error");
        return;
      }
      setEmailed(Boolean(data.emailed));
      setState("done");
    } catch {
      setMessage("Network problem. Please try again.");
      setState("error");
    }
  }

  if (state === "done") {
    return (
      <div role="status" className="card p-6">
        <p className="display text-3xl">Saved.</p>
        <p className="mt-2">
          {emailed
            ? "Check your inbox for a link to this report."
            : "Your details are saved. We couldn't send the email right now, but you can always come back to this page's link."}
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="card p-6" aria-labelledby="save-h">
      <h2 id="save-h" className="display text-3xl">
        Save this report
      </h2>
      <p className="mt-2">We&apos;ll email you the link. Your email and company never appear on the public page.</p>

      {/* honeypot: hidden from people, bots fill it */}
      <div aria-hidden="true" className="absolute -left-[9999px]">
        <label>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <div className="mt-5 grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="email" className="label">
            Email
          </label>
          <input id="email" name="email" type="email" required autoComplete="email" className="field" />
        </div>
        <div>
          <label htmlFor="company" className="label">
            Company (optional)
          </label>
          <input id="company" name="company" maxLength={100} autoComplete="organization" className="field" />
        </div>
        <div>
          <label htmlFor="role" className="label">
            Your role (optional)
          </label>
          <input id="role" name="role" maxLength={80} autoComplete="organization-title" className="field" />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="spendBand" className="label">
            Monthly LLM spend (optional)
          </label>
          <select id="spendBand" name="spendBand" className="field" defaultValue="">
            <option value="">Prefer not to say</option>
            {BANDS.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className="mt-5 grid gap-3">
        {verdict === "high" && (
          <label className="flex items-start gap-3 font-bold">
            <input type="checkbox" name="wantsCall" defaultChecked className="mt-1 h-5 w-5 accent-[var(--accent)]" />
            Yes, book me a call with Meterline to capture these savings.
          </label>
        )}
        <label className="flex items-start gap-3 font-bold">
          <input
            type="checkbox"
            name="priceAlerts"
            defaultChecked={verdict === "low"}
            className="mt-1 h-5 w-5 accent-[var(--accent)]"
          />
          Tell me when prices drop for my stack.
        </label>
      </div>

      <div aria-live="polite" className="mt-3 min-h-6">
        {state === "error" && (
          <p role="alert" className="font-bold">
            {message}
          </p>
        )}
      </div>
      <button className="btn mt-2" disabled={state === "busy"}>
        {state === "busy" ? "Saving…" : "Email me this report"}
      </button>
    </form>
  );
}
