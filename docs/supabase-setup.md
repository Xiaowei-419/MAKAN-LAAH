# Supabase setup (Phase 5)

You create the Supabase project. **Never paste secrets into chat, issues or commits.**
Everything below goes into `backend/.env` (git-ignored) or the Supabase dashboard.

> Estimated time: 10–15 minutes. Free tier is enough for the hackathon.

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

- Prefer the **Session pooler** string if your network is IPv4-only (common on campus/mobile).
- It looks like:

  ```
  postgresql://postgres.<project-ref>:<PASSWORD>@aws-0-<region>.pooler.supabase.com:5432/postgres
  ```

Convert it for Spring (add `jdbc:` and SSL):

```
SPRING_DATASOURCE_URL=jdbc:postgresql://aws-0-<region>.pooler.supabase.com:5432/postgres?sslmode=require
SPRING_DATASOURCE_USERNAME=postgres.<project-ref>
SPRING_DATASOURCE_PASSWORD=<YOUR-DB-PASSWORD>
```

> Keep the password only in `backend/.env`. Do not put it in the URL committed anywhere.

## 3. Collect API details (for later phases)

**Project Settings → API**:

| Value              | Where it goes                          | Safe in browser? |
| ------------------ | -------------------------------------- | ---------------- |
| Project URL        | `VITE_SUPABASE_URL` (frontend)         | ✅ yes            |
| `anon` public key  | `VITE_SUPABASE_ANON_KEY` (frontend)    | ✅ yes            |
| `service_role` key | **Nowhere in the frontend.** Not needed for our JPA setup | ❌ never      |

Our backend talks to Postgres directly via JDBC and validates Supabase JWTs in Phase 8,
so we do **not** need the service-role key at all. If a tutorial tells you to put it in
the browser, that tutorial is unsafe.

## 4. Create your local env file

From the repository root:

```powershell
Copy-Item backend\.env.example backend\.env
```

Fill in:

- `SPRING_DATASOURCE_URL`
- `SPRING_DATASOURCE_USERNAME`
- `SPRING_DATASOURCE_PASSWORD`

Leave the Google/Supabase JWT values blank for now.

Verify Git ignores it:

```powershell
git check-ignore -v backend\.env
# should print a .gitignore rule; if it prints nothing, STOP and tell me.
```

## 5. Google Cloud (needed in Phase 6–7 — can do now)

1. Create/select a Google Cloud project.
2. **APIs & Services → Library** → enable:
   - **Places API (New)**
   - **Routes API**
3. **APIs & Services → Credentials** → create **two API keys**:
   - `makan-laah-places` — restrict to Places API (New)
   - `makan-laah-routes` — restrict to Routes API
4. Set **budget alerts** (Billing → Budgets & alerts) — e.g. RM 20/month, alert at 50%.
5. Put both keys in `backend/.env`:

   ```
   GOOGLE_PLACES_API_KEY=...
   GOOGLE_ROUTES_API_KEY=...
   ```

   They stay server-side. The frontend never receives them.

## 6. Send me the green light

When `backend/.env` exists and contains the database values, reply:

> Supabase ready

I will then:

1. Add JPA, Flyway and the PostgreSQL driver to `backend/pom.xml`.
2. Configure `.env` loading for local runs.
3. Write `V1__init.sql` for `profiles`, `saved_restaurants`, `user_preferences`,
   `search_history`.
4. Run the migration against Supabase and verify with a repository test.

**Do not send me the password or connection string.** I only need to know the values are
in `backend/.env`; the app reads them locally.

## Troubleshooting

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| `The connection attempt failed` / timeout | Direct connection is IPv6-only on your network | Use the **Session pooler** string |
| `password authentication failed` | Password or username typo | Reset DB password in Supabase, update `.env` |
| `SSL required` | Missing `?sslmode=require` | Add it to the JDBC URL |
| `backend/.env` appears in `git status` | Ignore rule broken | Do not commit; tell me immediately |
