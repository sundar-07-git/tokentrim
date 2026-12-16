-- Tokentrim schema. Run once in the Supabase SQL editor.
-- All access goes through the server with the service-role key; RLS is on with no policies,
-- so the public (anon) key can read and write nothing.

create table if not exists reports (
  id text primary key,
  lines jsonb not null,
  created_at timestamptz not null default now()
);

create table if not exists leads (
  id uuid primary key default gen_random_uuid(),
  report_id text not null references reports(id) on delete cascade,
  email text not null,
  company text,
  role text,
  spend_band text,
  wants_call boolean not null default false,
  price_alerts boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists leads_report_idx on leads(report_id);

create table if not exists counters (
  key text primary key,
  count bigint not null default 0,
  window_start timestamptz not null default now()
);

alter table reports enable row level security;
alter table leads enable row level security;
alter table counters enable row level security;

-- Atomic fixed-window counter. Used for per-IP rate limits (amount = 1)
-- and for the daily LLM spend cap (amount = estimated micro-dollars).
-- Returns false, without counting, when the call would exceed the limit.
create or replace function bump_counter(
  p_key text, p_limit bigint, p_window_seconds int, p_amount bigint default 1
) returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  c bigint;
  ws timestamptz;
begin
  insert into counters(key, count, window_start) values (p_key, 0, now())
    on conflict (key) do nothing;
  select count, window_start into c, ws from counters where key = p_key for update;
  if ws < now() - make_interval(secs => p_window_seconds) then
    c := 0;
    ws := now();
  end if;
  if c + p_amount > p_limit then
    update counters set count = c, window_start = ws where key = p_key;
    return false;
  end if;
  update counters set count = c + p_amount, window_start = ws where key = p_key;
  return true;
end;
$$;

revoke all on function bump_counter(text, bigint, int, bigint) from public, anon, authenticated;
grant execute on function bump_counter(text, bigint, int, bigint) to service_role;

-- Newer Supabase projects do not grant table access to API roles automatically.
-- The server uses the secret (service_role) key, so grant it what it needs.
grant usage on schema public to service_role;
grant select, insert, update on table reports, leads, counters to service_role;
