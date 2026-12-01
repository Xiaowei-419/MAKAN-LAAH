-- ─────────────────────────────────────────────────────────────
-- MAKAN LAAH! — initial Supabase schema
--
-- Applied by Flyway when the `supabase-migrate` Spring profile is active,
-- or manually in the Supabase SQL editor.
--
-- Design notes
--   * User identity comes from Supabase Auth (`auth.users.id`).
--   * Row Level Security (RLS) is enabled AND forced on every user-owned table.
--   * Policies for the `authenticated` role let users touch only their own rows.
--   * The Spring backend uses a separate restricted role (`makanlaah_app`);
--     its policies live in docs/sql/app-role.sql because database roles are
--     provisioned manually, outside Flyway.
-- ─────────────────────────────────────────────────────────────

-- gen_random_uuid() is built into PostgreSQL 13+, but keeping pgcrypto makes
-- this migration safe on older Supabase projects too.
create extension if not exists pgcrypto;

-- ── profiles ─────────────────────────────────────────────────
-- One row per Supabase Auth user. Created on first sign-in by the backend
-- (or a future auth trigger); no email/password data is duplicated here.
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  display_name text,
  created_at timestamptz not null default now()
);

-- ── saved_places ─────────────────────────────────────────────
create table if not exists public.saved_places (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  place_id text not null,
  note text,
  created_at timestamptz not null default now(),
  constraint saved_places_user_place_unique unique (user_id, place_id),
  constraint saved_places_place_id_not_blank check (length(btrim(place_id)) > 0)
);

-- ── user_preferences ─────────────────────────────────────────
create table if not exists public.user_preferences (
  user_id uuid primary key references auth.users (id) on delete cascade,
  preferred_food_types text[] not null default '{}'::text[],
  default_budget numeric(10, 2),
  max_radius_m integer,
  preferred_modes text[] not null default '{}'::text[],
  updated_at timestamptz not null default now(),
  constraint user_preferences_budget_non_negative
    check (default_budget is null or default_budget >= 0),
  constraint user_preferences_radius_positive
    check (max_radius_m is null or max_radius_m > 0)
);

-- ── search_history ───────────────────────────────────────────
-- user_id is nullable so guest searches can be recorded without inventing an
-- account. Guest rows must only be written by the backend, never by clients.
create table if not exists public.search_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users (id) on delete cascade,
  search_label text not null,
  selected_filters jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  constraint search_history_label_not_blank
    check (length(btrim(search_label)) > 0)
);

-- ── indexes for the queries the API will run ─────────────────
create index if not exists saved_places_user_created_idx
  on public.saved_places (user_id, created_at desc);

create index if not exists search_history_user_created_idx
  on public.search_history (user_id, created_at desc);

create index if not exists search_history_created_idx
  on public.search_history (created_at desc);

-- ── updated_at trigger ───────────────────────────────────────
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists user_preferences_set_updated_at on public.user_preferences;
create trigger user_preferences_set_updated_at
  before update on public.user_preferences
  for each row
  execute function public.set_updated_at();

-- ── Row Level Security ───────────────────────────────────────
alter table public.profiles enable row level security;
alter table public.saved_places enable row level security;
alter table public.user_preferences enable row level security;
alter table public.search_history enable row level security;

-- FORCE also applies RLS to the table owner, so a privileged connection
-- cannot silently bypass the policies.
alter table public.profiles force row level security;
alter table public.saved_places force row level security;
alter table public.user_preferences force row level security;
alter table public.search_history force row level security;

-- Policies for Supabase's `authenticated` role (direct PostgREST access).
-- `(select auth.uid())` is evaluated once per statement instead of per row.

drop policy if exists profiles_select_own on public.profiles;
create policy profiles_select_own on public.profiles
  for select to authenticated
  using ((select auth.uid()) = id);

drop policy if exists profiles_insert_own on public.profiles;
create policy profiles_insert_own on public.profiles
  for insert to authenticated
  with check ((select auth.uid()) = id);

drop policy if exists profiles_update_own on public.profiles;
create policy profiles_update_own on public.profiles
  for update to authenticated
  using ((select auth.uid()) = id)
  with check ((select auth.uid()) = id);

drop policy if exists profiles_delete_own on public.profiles;
create policy profiles_delete_own on public.profiles
  for delete to authenticated
  using ((select auth.uid()) = id);

drop policy if exists saved_places_all_own on public.saved_places;
create policy saved_places_all_own on public.saved_places
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists user_preferences_all_own on public.user_preferences;
create policy user_preferences_all_own on public.user_preferences
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

drop policy if exists search_history_all_own on public.search_history;
create policy search_history_all_own on public.search_history
  for all to authenticated
  using ((select auth.uid()) = user_id)
  with check ((select auth.uid()) = user_id);

-- ── grants for the Supabase `authenticated` role ─────────────
grant usage on schema public to authenticated;
grant select, insert, update, delete
  on public.profiles,
     public.saved_places,
     public.user_preferences,
     public.search_history
  to authenticated;
