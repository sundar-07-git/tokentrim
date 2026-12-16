import { cleanEnv } from "./env";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { customAlphabet } from "nanoid";
import { readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { WorkloadLine } from "./types";

/**
 * Persistence layer. Uses Supabase when SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are set,
 * otherwise a temp-file fallback so the app runs locally with zero setup.
 * The service-role key is server-only: this module must never be imported by client code.
 */

const newId = customAlphabet("23456789abcdefghijkmnpqrstuvwxyz", 10);

let client: SupabaseClient | null | undefined;
function db(): SupabaseClient | null {
  if (client !== undefined) return client;
  const url = cleanEnv("SUPABASE_URL");
  const key = cleanEnv("SUPABASE_SERVICE_ROLE_KEY");
  client = url && key ? createClient(url, key, { auth: { persistSession: false } }) : null;
  return client;
}

export function usingDatabase(): boolean {
  return db() !== null;
}

// ---- local fallback (no database configured) ----------------------------------
// Next runs route handlers and page renders in separate workers, so an in-memory Map is not
// shared between them. For local development we persist to a small JSON file in the OS temp dir.
// Production uses Supabase; this path is never used there.
interface LocalData {
  reports: Record<string, WorkloadLine[]>;
  leads: Lead[];
  counters: Record<string, { count: number; start: number }>;
}
const LOCAL_FILE = join(tmpdir(), "tokentrim-dev-store.json");
function localLoad(): LocalData {
  try {
    return JSON.parse(readFileSync(LOCAL_FILE, "utf8")) as LocalData;
  } catch {
    return { reports: {}, leads: [], counters: {} };
  }
}
function localSave(d: LocalData) {
  writeFileSync(LOCAL_FILE, JSON.stringify(d));
}

export interface Lead {
  reportId: string;
  email: string;
  company?: string;
  role?: string;
  spendBand?: string;
  wantsCall: boolean;
  priceAlerts: boolean;
}

export async function saveReport(lines: WorkloadLine[]): Promise<string> {
  const id = newId();
  const d = db();
  if (!d) {
    const data = localLoad();
    data.reports[id] = lines;
    localSave(data);
    return id;
  }
  const { error } = await d.from("reports").insert({ id, lines });
  if (error) throw new Error(`saveReport failed: ${error.message}`);
  return id;
}

export async function getReportLines(id: string): Promise<WorkloadLine[] | null> {
  if (!/^[a-z0-9]{10}$/.test(id)) return null;
  const d = db();
  if (!d) return localLoad().reports[id] ?? null;
  const { data, error } = await d.from("reports").select("lines").eq("id", id).maybeSingle();
  if (error) throw new Error(`getReport failed: ${error.message}`);
  return (data?.lines as WorkloadLine[] | undefined) ?? null;
}

export async function saveLead(lead: Lead): Promise<void> {
  const d = db();
  if (!d) {
    const data = localLoad();
    data.leads.push(lead);
    localSave(data);
    return;
  }
  const { error } = await d.from("leads").insert({
    report_id: lead.reportId,
    email: lead.email,
    company: lead.company || null,
    role: lead.role || null,
    spend_band: lead.spendBand || null,
    wants_call: lead.wantsCall,
    price_alerts: lead.priceAlerts,
  });
  if (error) throw new Error(`saveLead failed: ${error.message}`);
}

/**
 * Atomically add `amount` to a fixed-window counter. Returns false (and counts nothing) when
 * that would exceed `limit`. Used for per-IP rate limits and for the daily LLM spend cap.
 */
export async function bumpCounter(key: string, limit: number, windowSeconds: number, amount = 1): Promise<boolean> {
  const d = db();
  if (!d) {
    const data = localLoad();
    const now = Date.now();
    const cur = data.counters[key];
    const fresh = !cur || now - cur.start > windowSeconds * 1000;
    const count = fresh ? 0 : cur.count;
    if (count + amount > limit) return false;
    data.counters[key] = { count: count + amount, start: fresh ? now : cur.start };
    localSave(data);
    return true;
  }
  const { data, error } = await d.rpc("bump_counter", {
    p_key: key,
    p_limit: limit,
    p_window_seconds: windowSeconds,
    p_amount: amount,
  });
  // Fail closed: if the counter store is down we refuse rather than risk uncapped spend.
  if (error) {
    console.error("bump_counter failed, code:", error.code);
    return false;
  }
  return data === true;
}
