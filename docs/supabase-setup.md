# Supabase setup (Phase 6)

You create the Supabase project. **Never paste secrets into chat, issues or commits.**
Everything below goes into `backend/.env` (git-ignored) or the Supabase dashboard.

> Estimated time: 15–20 minutes. Free tier is enough for the hackathon.
>
> The repo already contains the schema (`backend/src/main/resources/db/migration/V1__init.sql`)
> and the restricted-role script (`docs/sql/app-role.sql`). You provide the project and
> credentials; the SQL is ready.

---

## 1. Create the project

1. Sign in at <https://supabase.com/dashboard> (GitHub sign-in is fine).
2. **New project**.
3. Settings:
   - **Name:** `makan-laah`
   - **Database password:** generate a long random password and save it in a password manager.
   - **Region:** **Southeast Asia (Singapore)** — lowest latency for Malaysia.
4. Wait for provisioning (~2 minutes).

## 2. Collect connection details

In the dashboard: **Project Settings → Database → Connection string**.

- Prefer the **Session pooler** string if your network is IPv4-only (common on
  campus/mobile). **Render is IPv4-only**, so a deployed backend must use the
  pooler; the direct `db.<project-ref>.supabase.co` host is IPv6-only and fails
  with `java.net.SocketException: Network unreachable`.
- Direct connection is fine locally if your network supports IPv6.
- It looks like (the pooler prefix is `aws-0` or `aws-1`, depending on the project):

  ```
  postgresql://postgres.<project-ref>:<PASSWORD>@aws-1-<region>.pooler.supabase.com:5432/postgres
  ```

Convert it for Spring (add `jdbc:` and SSL):

```
SUPABASE_MIGRATION_DB_URL=jdbc:postgresql://aws-1-<region>.pooler.supabase.com:5432/postgres?sslmode=require
SUPABASE_MIGRATION_DB_USERNAME=postgres.<project-ref>
SUPABASE_MIGRATION_DB_PASSWORD=<YOUR-DB-PASSWORD>
```

The runtime connection (`SUPABASE_DB_*`) uses the same pooler host with the
restricted role as the suffix: `makanlaah_app.<project-ref>`.

> Verified on this project: pooler host `aws-1-ap-southeast-1.pooler.supabase.com`
> resolves to IPv4, while `db.<project-ref>.supabase.co` has no `A` record.

> Keep the password only in `backend/.env`. Do not put it in a URL committed anywhere.

## 3. Collect API details

**Project Settings → API**:

| Value              | Where it goes                       | Safe in browser? |
| ------------------ | ----------------------------------- | ---------------- |
| Project URL        | `VITE_SUPABASE_URL` (frontend)      | ✅ yes            |
| `anon` public key  | `VITE_SUPABASE_ANON_KEY` (frontend) | ✅ yes            |
| `service_role` key | **Nowhere in the frontend**         | ❌ never          |

Our backend talks to Postgres directly via JDBC and validates Supabase JWTs, so the
service-role key is **not needed at all**. If a tutorial tells you to put it in the
browser, that tutorial is unsafe.

Also copy the JWT issuer (**Project Settings → API → JWT Settings**):

```
SUPABASE_JWT_ISSUER_URI=https://<project-ref>.supabase.co/auth/v1
```

## 4. Create your local env file

From the repository root:

```powershell
Copy-Item backend\.env.example backend\.env
```

Fill in:

- `SUPABASE_MIGRATION_DB_URL` / `..._USERNAME` / `..._PASSWORD` (owner credentials)
- `SUPABASE_JWT_ISSUER_URI`
- the frontend values in `frontend/.env.local`

Leave `SUPABASE_DB_*` (runtime) blank until step 6 creates the restricted role.

`application.yml` imports `backend/.env` automatically when the backend is started from
the `backend` directory. Do **not** put `SPRING_PROFILES_ACTIVE` inside `.env`; pass the
profile on the command line so tests stay database-free.

Verify Git ignores it:

```powershell
git check-ignore -v backend\.env
# should print a .gitignore rule; if it prints nothing, STOP and tell me.
```

## 4.1 Configure auth URLs and email confirmation

Email confirmation is enabled on the project (verified 2026-12-03):
`POST /auth/v1/signup` returns a user with `confirmation_sent_at` but **no session**,
and password sign-in returns `400 email_not_confirmed` until the address is confirmed.
The frontend already shows a "check your email" message in that case.

In **Authentication → URL Configuration**:

- **Site URL:** `http://localhost:5173` for local work (use the Vercel URL in production).
- **Redirect URLs:** add `http://localhost:5173/**` and the production origin.

The signup call does not pass `emailRedirectTo`, so Supabase uses the **Site URL**.
Click the link in a real inbox (check spam), then sign in. Delivery itself can only be
confirmed from that inbox; **Authentication → Logs** shows the send attempts.

## 5. Apply the schema with Flyway

From `backend`:

```powershell
.\mvnw.cmd spring-boot:run -Dspring-boot.run.profiles=supabase-migrate
```

Flyway runs `V1__init.sql` before the API accepts traffic. Look for
`Successfully applied 1 migration`, then stop the process with `Ctrl+C`.

Prefer a one-shot run that exits after migrating:

```powershell
.\mvnw.cmd -DskipTests package
java -jar target\backend-0.0.1-SNAPSHOT.jar `
  --spring.profiles.active=supabase-migrate `
  --spring.main.web-application-type=none
```

Verify in the Supabase **Table Editor**: `profiles`, `saved_places`,
`user_preferences`, `search_history` exist. `flyway_schema_history` is also created.

> Re-running Flyway is safe: applied migrations are skipped by checksum.
> If you ever need to start over on an empty project, drop the four tables and
> `flyway_schema_history`, then run the migration again.

## 6. Create the restricted runtime role (do not skip)

In the Supabase **SQL Editor**, open `docs/sql/app-role.sql`, paste it, and run it.
It creates `makanlaah_app` (no login yet), grants DML only, and adds fail-closed RLS
policies that trust a per-transaction `app.user_id` setting.

Then set a login password **yourself** in the SQL editor:

```sql
alter role makanlaah_app with login password 'REPLACE_WITH_A_LONG_RANDOM_PASSWORD';
```

Now fill the runtime values in `backend/.env`:

```
SUPABASE_DB_URL=jdbc:postgresql://aws-0-<region>.pooler.supabase.com:5432/postgres?sslmode=require
SUPABASE_DB_USERNAME=makanlaah_app.<project-ref>
SUPABASE_DB_PASSWORD=<THE PASSWORD YOU JUST SET>
```

On the session pooler, custom roles typically use `<role>.<project-ref>`; on a direct
connection use just `makanlaah_app`. Use whichever form the dashboard shows.

Run the API with the runtime profile:

```powershell
.\mvnw.cmd spring-boot:run -Dspring-boot.run.profiles=supabase
```

`GET /api/v1/health` must still return `200` even if the database is temporarily down.
Protected endpoints (`/api/v1/profile`, `/api/v1/saved-places`, `/api/v1/preferences`,
`/api/v1/history`) return `401` with a JSON body until a valid Supabase token is sent.

## 7. Verify RLS and permissions (manual, required)

These checks must be run against the real project. Until they pass, do not claim the
database is secure.

```sql
-- Run as the project owner in the SQL Editor.
-- 1. Pick two real auth user ids (create two test users first).
-- 2. Insert one saved place for each user.
insert into public.saved_places (user_id, place_id)
values ('<USER_A_UUID>', 'test-place-a');

insert into public.saved_places (user_id, place_id)
values ('<USER_B_UUID>', 'test-place-b');

-- 3. Act as the restricted role with USER_A's identity.
begin;
select set_config('app.user_id', '<USER_A_UUID>', true);
set local role makanlaah_app;
select user_id, place_id from public.saved_places;
-- expected: only USER_A's row
rollback;

-- 4. Act as the restricted role with NO identity set.
begin;
set local role makanlaah_app;
select count(*) from public.saved_places;
-- expected: 0 (fail closed)
rollback;
```

Expected results:

| Check | Expected |
| --- | --- |
| User A sees only User A's rows | ✅ |
| User B's place is invisible to User A | ✅ |
| No `app.user_id` → zero rows | ✅ |
| `makanlaah_app` cannot `CREATE TABLE` | ✅ permission denied |
| Duplicate `(user_id, place_id)` insert | ✅ unique violation |

Clean up the test rows afterwards.

## 7.1 Run the automated Phase 6 database checks (recommended)

The service layer can be tested against the real project. The test creates two
temporary `auth.users` rows as the owner and deletes them afterwards; saved places,
profiles, preferences and history cascade away with them.

From `backend`:

```powershell
$env:MAKANLAAH_DB_TESTS='true'
.\mvnw.cmd test -Dtest=UserDataIntegrationTest
Remove-Item Env:\MAKANLAAH_DB_TESTS
```

Expected: `Tests run: 2, Failures: 0`.

This proves JPA mappings against the real schema, transaction-local `app.user_id`
scoping, RLS isolation between two users, duplicate rejection, and jsonb/text[]
handling. A normal `.\mvnw.cmd test` skips it automatically, so CI needs no database.

> Supabase projects currently sign access tokens with **ES256** (older projects use
> RS256). The backend fetches the project JWKS and accepts both algorithms, and it
> accepts the `aud` claim as either a string or a list. A signed-in smoke test
> against the real project must cover `GET/PUT /profile`, preferences, saved places,
> history, delete, and `401` without a token.

## 8. Google Cloud (needed in Phase 7–8 — can do now)

1. Create/select a Google Cloud project.
2. **APIs & Services → Library** → enable:
   - **Places API (New)**
   - **Routes API**
3. **APIs & Services → Credentials** → create **one API key** named
   `makan-laah-server`, then restrict it:
   - **Application restrictions:** None (server-side key; do not ship it to browsers)
   - **API restrictions:** Places API (New) + Routes API
4. Set **budget alerts** (Billing → Budgets & alerts) — e.g. RM 20/month, alert at 50%.
5. Put the key in `backend/.env`:

   ```
   GOOGLE_MAPS_API_KEY=...
   ```

   It stays server-side. The frontend never receives it.

> A “demo” key is still a real billable Google Cloud key. Check the current
> [Places API (New) pricing](https://developers.google.com/maps/documentation/places/web-service/usage-and-billing)
> and [Routes API pricing](https://developers.google.com/maps/documentation/routes/usage-and-billing)
> before generating traffic.

## 9. Troubleshooting

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| `The connection attempt failed` / timeout | Direct connection is IPv6-only on your network | Use the **Session pooler** string |
| `password authentication failed` | Password or username typo / role has no LOGIN | Reset password, run the `alter role ... login` step |
| `SSL required` | Missing `?sslmode=require` | Add it to the JDBC URL |
| Flyway: `permission denied for schema public` | Used the restricted role for migration | Use `supabase-migrate` with owner credentials |
| Flyway: `relation "auth.users" does not exist` | Not a Supabase database | Point at the Supabase project, not a local Postgres |
| `backend/.env` appears in `git status` | Ignore rule broken | Do not commit; tell me immediately |
