# Deployment runbook

This runbook deploys the existing stack without changing the architecture:

| Layer    | Platform              | Config in this repo                                   |
| -------- | --------------------- | ----------------------------------------------------- |
| Frontend | Vercel                | `frontend/vercel.json`                                |
| Backend  | Render (Docker)       | `backend/Dockerfile`, `backend/.dockerignore`, `render.yaml` |
| Database | Supabase PostgreSQL   | `backend/src/main/resources/db/migration/V1__init.sql`, `docs/sql/app-role.sql` |

**Live deployment:**
- Frontend — <https://makan-laah.vercel.app>
- Backend — <https://makan-laah-api.onrender.com>

CI runs the same backend/frontend checks on every push to `main`, builds
`backend/Dockerfile`, starts the container, and verifies `GET /api/v1/health` before
the configuration is trusted.

> **Secrets rule:** the Google API key, database passwords and the Supabase
> `service_role` key never go into Vercel, the frontend bundle, or Git. The
> `service_role` key is not needed by this project at all.

---

## 1. Prerequisites

1. Supabase project already created, schema applied, and the restricted
   `makanlaah_app` role configured — follow [`supabase-setup.md`](supabase-setup.md).
2. Google key restricted to **Places API (New)** and **Routes API**, server-side only.
   Do **not** use an application (IP/referrer) restriction that only allows your
   local network: Render Free has dynamic outbound IPs, and Google then returns
   `403` (`Places provider returned HTTP 403` in the backend logs). Keep the key
   server-side, restrict it by API, and set a quota/budget alert instead.
3. GitHub repository connected to Vercel and Render.
4. A real inbox you can open for the signup confirmation check.

Before deploying, confirm the repository is clean and CI is green:

```bash
git status
gh run list --workflow=ci.yml --limit 3
```

---

## 2. Supabase auth URLs

Supabase sends signup confirmation emails. Signup returns **no session** until the
address is confirmed, and signing in before confirming returns
`400 email_not_confirmed`. That behaviour is intentional and was verified against
the live project.

In **Supabase Dashboard → Authentication → URL Configuration**:

- **Site URL:** `https://<your-app>.vercel.app`
- **Redirect URLs:** add `https://<your-app>.vercel.app/**` and
  `http://localhost:5173/**` (local development).

The current signup call does not pass `emailRedirectTo`, so Supabase falls back to
the **Site URL**. Update it again if the Vercel domain changes.

> Email delivery itself can only be confirmed from a real inbox (including spam).
> Check **Authentication → Logs** if a confirmation email never arrives.

---

## 3. Backend on Render

### Option A — Blueprint (recommended)

1. Render Dashboard → **New → Blueprint**.
2. Select this repository. Render reads `render.yaml`.
3. Fill the prompted secret values:

   | Variable                   | Value                                                        |
   | -------------------------- | ------------------------------------------------------------ |
   | `CORS_ALLOWED_ORIGINS`     | `https://<your-app>.vercel.app` (comma-separate more origins) |
   | `GOOGLE_MAPS_API_KEY`      | Restricted server key                                        |
   | `SUPABASE_JWT_ISSUER_URI`  | `https://<project-ref>.supabase.co/auth/v1`                  |
   | `SUPABASE_DB_URL`          | Session-pooler JDBC URL, `?sslmode=require`                  |
   | `SUPABASE_DB_USERNAME`     | `makanlaah_app.<project-ref>` on the pooler                  |
   | `SUPABASE_DB_PASSWORD`     | Password for the restricted runtime role                     |

4. Deploy. Render builds `backend/Dockerfile`, runs the container as a non-root
   user, and health-checks `GET /api/v1/health`.

`SPRING_PROFILES_ACTIVE=supabase` is set by the blueprint, so the user-data
endpoints and JWT validation are enabled. Render injects `PORT`; the app reads
`SERVER_PORT`, then `PORT`, then `8080` (`server.port` in `application.yml`).

### Option B — Manual Docker service

Create a **Web Service → Docker** with:

- Root directory: `backend`
- Dockerfile path: `backend/Dockerfile`
- Health check path: `/api/v1/health`
- The same environment variables as above.

### Backend smoke test

```bash
curl -i https://<your-api>.onrender.com/api/v1/health
# 200, JSON: {"status":"ok", ...}

# CORS preflight from the deployed frontend origin
curl -i -X OPTIONS https://<your-api>.onrender.com/api/v1/discovery \
  -H "Origin: https://<your-app>.vercel.app" \
  -H "Access-Control-Request-Method: POST"
# 200 with Access-Control-Allow-Origin
```

Free Render services sleep after inactivity, so the first request can take up to
about a minute. That is a hosting limitation, not an API failure.

---

## 4. Frontend on Vercel

1. Vercel → **Add New → Project** → import the repository.
2. Set **Root Directory** to `frontend`. `vercel.json` sets the Vite build
   (`npm run build` → `dist`) and the SPA rewrite so deep links such as
   `/restaurants/<placeId>` resolve to `index.html`.
3. Add environment variables (all are public by design):

   | Variable                 | Value                                  |
   | ------------------------ | -------------------------------------- |
   | `VITE_API_BASE_URL`      | `https://<your-api>.onrender.com`      |
   | `VITE_SUPABASE_URL`      | `https://<project-ref>.supabase.co`    |
   | `VITE_SUPABASE_ANON_KEY` | Supabase `anon` public key             |

   Do **not** add `SUPABASE_DB_*`, `GOOGLE_MAPS_API_KEY`, or any key named
   `service_role` to Vercel.
4. Deploy, then open the site and confirm the home page shows **API connected**.
5. If you set the backend CORS origin before the final Vercel domain was known,
   update `CORS_ALLOWED_ORIGINS` in Render and redeploy the backend.

The committed `vercel.json` also adds `X-Content-Type-Options: nosniff`,
`X-Frame-Options: DENY`, and `Referrer-Policy: strict-origin-when-cross-origin`.

---

## 5. Production verification

Run these against the deployed URLs, not localhost:

| Check | Expected |
| --- | --- |
| `GET /api/v1/health` | `200` |
| Guest discovery near KLCC | Real places, scores and reasons |
| Deep link `/restaurants/<placeId>` refreshed directly | App loads (SPA rewrite) |
| Open in Google Maps link | Opens the real place |
| Signup with a real inbox | Confirmation email arrives; sign-in blocked until confirmed |
| Confirm email, then sign in | Redirected to the originally requested page |
| Save/remove a place | Persists for that user only |
| Request profile/saved places without a token | `401` JSON error |
| Request with a second account | Cannot see the first account's data |
| Browser console | No CORS errors, no exposed secrets |

If auth fails with `401` after login, check that `SUPABASE_JWT_ISSUER_URI`
matches the project issuer exactly and that the backend is running the
`supabase` profile.

If Google-backed endpoints return `503 PROVIDER_NOT_CONFIGURED`, the Render
service is missing `GOOGLE_MAPS_API_KEY`, or the key restriction does not allow
the Places API (New)/Routes API.

If discovery works but saved places fail, the runtime database variables are
wrong or `makanlaah_app` was not granted login/RLS policies. Re-run the checks in
[`supabase-setup.md`](supabase-setup.md).

If the Render deploy fails at startup with
`java.net.SocketException: Network unreachable` and
`Unable to determine Dialect without JDBC metadata`, the backend is using the
direct Supabase host (`db.<project-ref>.supabase.co`), which is IPv6-only, while
Render is IPv4-only. Use the **Session pooler** host instead
(`aws-1-<region>.pooler.supabase.com:5432`) with
`SUPABASE_DB_USERNAME=makanlaah_app.<project-ref>`. The build itself succeeds in
this case; only the container start fails.

If guest discovery returns **502** and the logs show
`Places provider returned HTTP 403 (PERMISSION_DENIED: The caller does not have permission)`
while the **same key works locally and from another cloud**, the key is fine — the
host's egress network is being rejected. Render's **Singapore** region hit this;
deploying the same service in **Frankfurt** fixed it with no key changes. Try a
different Render region (for example `frankfurt` or `oregon`) before regenerating
the key.

---

## 6. Security checklist

- [ ] No real key or password in Git (`git grep -n "AIza"` returns nothing).
- [ ] Vercel contains only `VITE_*` public values.
- [ ] Google key restricted to the two APIs. Render Free has dynamic outbound
      IPs, so an IP allowlist cannot be used there; rely on API restrictions,
      quotas/budget alerts, and keep the key server-side only.
- [ ] `CORS_ALLOWED_ORIGINS` lists only deployed frontend origins (no `*`).
- [ ] Supabase RLS policies still fail closed without `app.user_id`.
- [ ] Backend and frontend are both HTTPS.
- [ ] Confirmation-email flow tested end-to-end with a real inbox.

---

## 7. Rollback

- **Vercel:** Deployments → select the previous successful deployment → **Promote**.
- **Render:** Events → select the previous deploy → **Rollback**.
- **Database:** migrations are additive in `V1__init.sql`. Do not drop production
  tables to roll back an app deploy; roll back the service instead.
