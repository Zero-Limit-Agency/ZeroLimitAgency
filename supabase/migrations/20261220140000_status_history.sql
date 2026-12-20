-- Historique de la page de statut (status.zerolimit.agency).
-- Accès réservé au rôle service (serveur Next.js) : RLS activée, aucune policy, droits retirés à anon/authenticated.
begin;

create table public.status_checks (
  id bigint generated always as identity primary key,
  checked_at timestamptz not null default now(),
  component text not null check (component ~ '^[a-z]{2,16}$'),
  state text not null check (state in ('operational','maintenance','degraded','outage','paused')),
  ms integer check (ms is null or ms between 0 and 600000)
);
create index status_checks_component_time_idx on public.status_checks (component, checked_at desc);
create index status_checks_time_idx on public.status_checks (checked_at);

create table public.status_incidents (
  id bigint generated always as identity primary key,
  component text not null check (component ~ '^[a-z]{2,16}$'),
  state text not null check (state in ('degraded','outage')),
  started_at timestamptz not null default now(),
  resolved_at timestamptz,
  check (resolved_at is null or resolved_at >= started_at)
);
-- Un seul incident ouvert par service.
create unique index status_incidents_open_idx on public.status_incidents (component) where resolved_at is null;
create index status_incidents_started_idx on public.status_incidents (started_at desc);

create table public.status_heartbeats (
  component text primary key check (component ~ '^[a-z]{2,16}$'),
  last_seen timestamptz not null default now()
);

alter table public.status_checks enable row level security;
alter table public.status_incidents enable row level security;
alter table public.status_heartbeats enable row level security;
revoke all on public.status_checks, public.status_incidents, public.status_heartbeats from public, anon, authenticated;
grant select, insert, delete on public.status_checks to service_role;
grant select, insert, update on public.status_incidents to service_role;
grant select, insert, update on public.status_heartbeats to service_role;

-- Agrégat quotidien (UTC) sur les p_days derniers jours, pour les barres de disponibilité.
create function public.status_daily(p_days integer)
returns table (component text, day date, total bigint, outage bigint, degraded bigint, maintenance bigint)
language sql
stable
security invoker
set search_path = ''
as $$
  select c.component, (c.checked_at at time zone 'utc')::date as day,
         count(*) as total,
         count(*) filter (where c.state = 'outage') as outage,
         count(*) filter (where c.state = 'degraded') as degraded,
         count(*) filter (where c.state = 'maintenance') as maintenance
  from public.status_checks c
  where c.checked_at >= (now() at time zone 'utc')::date - (least(greatest(p_days, 1), 90) - 1)
  group by 1, 2
$$;
revoke all on function public.status_daily(integer) from public, anon, authenticated;
grant execute on function public.status_daily(integer) to service_role;

commit;
