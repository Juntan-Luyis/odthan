-- 011 — Journal des événements de sécurité (écrit par le middleware via la clé service, lu par le personnel autorisé).
create table if not exists public.security_events (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  kind text not null check (char_length(kind) <= 80),
  severity text not null check (severity in ('info','warning','critical')),
  path text check (char_length(path) <= 200),
  ip_hash text check (char_length(ip_hash) <= 64),   -- jamais l'IP en clair
  detail jsonb not null default '{}'::jsonb
);
create index if not exists security_events_created_idx on public.security_events (created_at desc);
create index if not exists security_events_kind_idx on public.security_events (kind, created_at desc);

alter table public.security_events enable row level security;
-- Aucune politique d'écriture : seule la clé service (qui contourne RLS) peut insérer. Personne ne peut modifier ni supprimer depuis l'application.
revoke all on public.security_events from anon, authenticated;
grant select on public.security_events to authenticated;
drop policy if exists security_events_select on public.security_events;
create policy security_events_select on public.security_events for select to authenticated using (public.has_perm('logs.view'));

-- Rétention : à planifier (pg_cron ou tâche de maintenance). 180 jours par défaut.
create or replace function public.purge_security_events(p_days int default 180)
returns bigint language sql security definer set search_path = public as $$
  with d as (delete from public.security_events where created_at < now() - make_interval(days => p_days) returning 1)
  select count(*) from d
$$;
revoke all on function public.purge_security_events(int) from public, anon, authenticated;
