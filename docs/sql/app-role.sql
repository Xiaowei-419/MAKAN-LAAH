-- ─────────────────────────────────────────────────────────────
-- MAKAN LAAH! — restricted backend database role (MANUAL, one-off)
--
-- Run this once in the Supabase SQL editor as the project owner (`postgres`),
-- AFTER the V1 migration has created the tables.
--
-- Why a separate role?
--   The Spring backend connects over JDBC. If it used a privileged role,
--   PostgreSQL could bypass Row Level Security and a backend bug could expose
--   another user's rows. `makanlaah_app` has DML rights only, and its RLS
--   policies fail closed unless the backend sets `app.user_id` for the
--   current transaction.
--
-- This file is documentation, not a Flyway migration: database roles and
-- passwords are environment/infrastructure concerns, not schema versions.
-- ─────────────────────────────────────────────────────────────

-- 1. Create the role without a password (nologin until you set one).
do $$
begin
  if not exists (select 1 from pg_roles where rolname = 'makanlaah_app') then
    create role makanlaah_app nologin noinherit nobypassrls;
  end if;
end
$$;

-- 2. Let it read/write data, but never change the schema.
grant usage on schema public to makanlaah_app;
grant select, insert, update, delete
  on public.profiles,
     public.saved_places,
     public.user_preferences,
     public.search_history
  to makanlaah_app;
grant usage, select on all sequences in schema public to makanlaah_app;
revoke create on schema public from makanlaah_app;

-- 3. Always enforce RLS for this role.
alter role makanlaah_app set row_security = on;

-- 4. Policies that trust only the per-transaction `app.user_id` setting.
--    Unset/blank values evaluate to NULL, so every check fails closed.

drop policy if exists profiles_app_own on public.profiles;
create policy profiles_app_own on public.profiles
  for all to makanlaah_app
  using (id = nullif(current_setting('app.user_id', true), '')::uuid)
  with check (id = nullif(current_setting('app.user_id', true), '')::uuid);

drop policy if exists saved_places_app_own on public.saved_places;
create policy saved_places_app_own on public.saved_places
  for all to makanlaah_app
  using (user_id = nullif(current_setting('app.user_id', true), '')::uuid)
  with check (user_id = nullif(current_setting('app.user_id', true), '')::uuid);

drop policy if exists user_preferences_app_own on public.user_preferences;
create policy user_preferences_app_own on public.user_preferences
  for all to makanlaah_app
  using (user_id = nullif(current_setting('app.user_id', true), '')::uuid)
  with check (user_id = nullif(current_setting('app.user_id', true), '')::uuid);

drop policy if exists search_history_app_own on public.search_history;
create policy search_history_app_own on public.search_history
  for all to makanlaah_app
  using (user_id = nullif(current_setting('app.user_id', true), '')::uuid)
  with check (user_id = nullif(current_setting('app.user_id', true), '')::uuid);

-- Guest history: the backend may insert a row with no user_id, but cannot read
-- another user's rows. This policy is deliberately insert-only.
drop policy if exists search_history_app_guest_insert on public.search_history;
create policy search_history_app_guest_insert on public.search_history
  for insert to makanlaah_app
  with check (user_id is null);

-- 5. Finally, give the role a login password. Run this yourself and keep the
--    value only in backend/.env — never commit it and never paste it in chat.
--
-- alter role makanlaah_app with login password 'REPLACE_WITH_A_LONG_RANDOM_PASSWORD';

-- ─────────────────────────────────────────────────────────────
-- Backend usage contract (implemented in Phase 6)
--
--   All protected operations must run inside a transaction and execute:
--
--     select set_config('app.user_id', ?, true);
--
--   where `?` is the verified JWT `sub`. `set_config(..., true)` is
--   transaction-local, so pooled connections cannot leak one user's identity
--   into the next request. Queries must ALSO filter by user_id in SQL; RLS is
--   defence in depth, not a substitute for correct backend scoping.
--
-- Supabase pooler note
--   On the session pooler the JDBC username for a custom role is usually
--   `makanlaah_app.<project-ref>` (for example
--   `makanlaah_app.abcdefghijklmnop`). On a direct connection it is just
--   `makanlaah_app`. Use whichever form the dashboard shows.
-- ─────────────────────────────────────────────────────────────
