# MAKAN LAAH! — Hackathon Handover

> **Find food. Compare journeys. Choose your makan.**
> IlmuCode Hackathon 2026 · Malaysia-first, mobile-first food discovery
>
> **Team Ctrl U** — Phong Xiao Wei · Chua Bi Yun

---

## The idea

Most food apps stop at *"restaurants near you."* **MAKAN LAAH!** answers the full
question: *what can I eat near me, within my budget, and how convenient is it to get
there by walking, car, or public transport?*

It combines real nearby places with an explainable recommendation score and a
**journey comparison layer** (distance **and** travel time per mode), so the choice
reflects food, budget, and real travel effort — not distance alone.

**Guest-first:** anyone can discover without an account. Sign-in only unlocks saved
places, preferences, and search history.

## Live demo

| Layer | URL |
| --- | --- |
| Frontend | **https://makan-laah.vercel.app** |
| Backend API | **https://makan-laah-api.onrender.com** (`GET /api/v1/health`) |

**Demo account:** sign in with the team-provided account (shown as **Pxw0419** when
signed in). Guest discovery works with no account.

> Render's free tier sleeps after ~15 min idle, so the first request after a pause
> can take about a minute to wake. That is hosting behaviour, not an app error.

## What's implemented

- **Discovery:** real nearby restaurants from Google Places API (New), with radius,
  budget, food-type, open-now and transport-preference filters.
- **Explainable scoring:** deterministic recommendation score with human-readable
  reasons; unknown data is never invented.
- **Journey comparison:** walking / driving / public-transport distance and duration
  from Google Routes API, shown side by side.
- **Auth:** Supabase email/password; the Spring backend validates Supabase JWTs.
- **Personal data:** profile, saved places, preferences, and search history, scoped
  per user by Postgres RLS.
- **UX:** responsive, mobile-first, accessible; clear empty/error states.

## Architecture

```
React + Vite (Vercel)  ──HTTPS──►  Spring Boot (Render, Java 21)
                                     ├─ Google Places / Routes (server-side only)
                                     ├─ JWT validation (Supabase)
                                     └─ JPA + Flyway
                                              │ JDBC (TLS, Session Pooler)
                                     Supabase PostgreSQL + Auth
```

Google API keys live **only on the backend** and never reach the browser bundle.

## Verified at handover

- Health `200`; CORS from the Vercel origin `200`; unauthenticated API returns `401`.
- Guest discovery returns real, ranked places; routes return real distances/durations.
- Demo login works; session persists; profile, preferences, history and saved-places
  return `200` with per-user data.
- No console errors; no secrets in Git or the deployed bundle.
- CI green on `main` (backend tests, frontend tests, Docker image + health smoke test).

## Stack

React 19 + TypeScript + Vite + Bootstrap 5 · Spring Boot 4.2 (Java 21, Maven) ·
Supabase (PostgreSQL + Auth) · Google Places API (New) + Google Routes API ·
Vercel + Render + GitHub Actions.

## Run locally

```bash
# frontend
cd frontend && npm install && npm run dev        # http://localhost:5173

# backend (Java 21)
cd backend && ./mvnw spring-boot:run -Dspring-boot.run.profiles=supabase
```

Copy `.env.example` → `.env` in each folder and fill in real values (both git-ignored).
Backend env: `GOOGLE_MAPS_API_KEY`, `SUPABASE_DB_*`, `SUPABASE_JWT_ISSUER_URI`,
`CORS_ALLOWED_ORIGINS`. Frontend env: `VITE_API_BASE_URL`, `VITE_SUPABASE_URL`,
`VITE_SUPABASE_ANON_KEY`.

## Known limits (honest scope)

- Place photos are not proxied yet (`photoUrl` is `null`), so no restaurant images.
- Some transport modes can be unavailable for a given trip; the UI says so instead of
  guessing.
- Budget uses Google price level, not an exact ringgit estimate.
- Render free tier cold-starts after idle.

## Docs

Deployment runbook: [`docs/deployment.md`](docs/deployment.md) ·
Supabase setup: [`docs/supabase-setup.md`](docs/supabase-setup.md) ·
Architecture: [`docs/architecture.md`](docs/architecture.md) ·
API: [`docs/api-documentation.md`](docs/api-documentation.md)

_Repository is private. All rights reserved._
