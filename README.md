# MAKAN LAAH! 🍜

> **Find food. Compare journeys. Choose your makan.**

[![CI](https://github.com/Xiaowei-419/MAKAN-LAAH/actions/workflows/ci.yml/badge.svg)](https://github.com/Xiaowei-419/MAKAN-LAAH/actions/workflows/ci.yml)

**IlmuCode Hackathon project** - Status: **Deployed — Vercel + Render + Supabase**

---

## What is MAKAN LAAH?

**MAKAN LAAH!** is a **Malaysia-focused, mobile-first food discovery web application**. It helps users:

1. **Discover real nearby restaurants and food stalls** (Google Places data).
2. **Filter food options** by their preferences and budget.
3. **Compare how convenient each place is to reach** by walking, car, or public transport.

The app answers one question:

> _"What can I actually eat near me, within my budget, and how convenient is it to get there using my preferred transport?"_

### Target users

- University students
- Working adults
- Local residents
- Tourists and visitors
- Anyone looking for affordable nearby food

### Differentiator

Most food-discovery apps stop at "here are restaurants near you". MAKAN LAAH! adds a **journey comparison layer**: the same restaurant can be evaluated by **walking, driving, and public transport**, so the recommendation reflects *food preference + budget + real travel convenience* — not distance alone.

> **Guest-first:** anyone can browse and discover restaurants without an account. Signing in is only needed for saved places, preferences, and search history.

---

## Fixed technology stack

> Recorded in [`docs/decisions/0001-tech-stack.md`](docs/decisions/0001-tech-stack.md). These choices are locked; any change requires an ADR and team approval.

### Frontend

| Concern    | Choice                                   |
| ---------- | ---------------------------------------- |
| Language   | TypeScript                               |
| UI library | React                                    |
| Build tool | Vite                                     |
| Styling    | Bootstrap 5 + HTML5 / CSS3               |
| Routing    | React Router                             |
| Design     | Responsive, **mobile-first**             |

### Backend

| Concern        | Choice                                                   |
| -------------- | -------------------------------------------------------- |
| Language / JDK | **Java 21 (LTS)**                                        |
| Framework      | **Spring Boot 4.2.x** (current stable line, Nov 2026)    |
| Build          | Maven                                                    |
| Web            | Spring Web                                               |
| Validation     | Spring Boot Validation                                   |
| Persistence    | Spring Data JPA                                          |
| Security       | Spring Security + OAuth2 Resource Server (JWT validation)|
| Database       | PostgreSQL JDBC driver                                   |
| Migrations     | Flyway                                                   |

### Database & auth

- **Supabase PostgreSQL** — profiles, saved restaurants, user preferences, search history
- **Supabase Auth** — token issuer; the Spring backend validates Supabase-issued JWTs

### External APIs

| API | Usage |
| --- | --- |
| **Google Places API (New)** | Nearby Search; Place Details when deeper info is needed |
| **Google Routes API** | Walking, driving and public-transport route comparison |

### Deployment

| Layer    | Platform              |
| -------- | --------------------- |
| Frontend | Vercel                |
| Backend  | Render (Java-capable) |
| Database | Supabase              |
| Repo     | GitHub (this repo)    |

---

## Architecture

```
┌────────────────────────────┐        ┌──────────────────────────────┐
│  React + Vite + Bootstrap  │  HTTPS │  Spring Boot 4.2 (Java 21)   │
│  (Vercel)                  │ ─────► │  REST API (Render)           │
└────────────────────────────┘        │  • Google Places / Routes    │
                                      │  • JWT validation (Supabase) │
                                      │  • JPA + Flyway              │
                                      └──────────────┬───────────────┘
                                                     │ JDBC (TLS)
                                      ┌──────────────▼───────────────┐
                                      │  Supabase PostgreSQL + Auth  │
                                      └──────────────────────────────┘

Google Places API (New) / Google Routes API  ◄── server-side calls only
     (API keys stay on the backend — never shipped to the browser)
```

**Key security rule:** Google API keys live **only on the backend**. The frontend must never call Google APIs directly with a secret key.

📐 Full system design, trust boundaries and request flows: [`docs/architecture.md`](docs/architecture.md).

---

## Repository structure

```
.
├── frontend/                 # React 19 + TypeScript + Vite 8 + Bootstrap 5
│   ├── src/
│   │   ├── components/       # Shared UI (navbar, cards, combobox, states)
│   │   ├── pages/            # Home, Discover, Results, Details, Saved, Auth, 404
│   │   ├── routes/           # AppRoutes — lazy route table + auth guard
│   │   ├── services/         # Typed HTTP calls to Spring + Supabase Auth
│   │   ├── features/         # Vertical slices (auth; discovery/journey/saved)
│   │   ├── hooks/            # Data-fetching + session + geolocation hooks
│   │   ├── lib/              # env, Supabase client, areas, formatting
│   │   ├── types/            # Shared TypeScript contracts
│   │   ├── styles/           # global.css + design tokens
│   │   ├── App.tsx
│   │   └── main.tsx
│   └── .env.example
├── backend/                  # Spring Boot 4.2 + Java 21 + Maven
│   ├── src/main/java/com/makanlaah/
│   │   ├── config/           # CORS + database-conditional beans
│   │   ├── controller/       # Health + user data endpoints (/api/v1)
│   │   ├── service/          # Business logic + app.user_id scoping
│   │   ├── client/           # Google API clients (Phase 7+)
│   │   ├── dto/              # API request/response records
│   │   ├── entity/           # JPA entities for the four user tables
│   │   ├── repository/       # Spring Data repositories
│   │   ├── security/         # Default-deny + Supabase JWT validation
│   │   ├── exception/        # JSON error envelope
│   │   └── MakanLaahApplication.java
│   ├── src/main/resources/
│   │   ├── application.yml
│   │   ├── application-supabase.yml          # runtime (restricted role)
│   │   ├── application-supabase-migrate.yml  # one-off Flyway (owner role)
│   │   └── db/migration/V1__init.sql         # tables, indexes, RLS policies
│   ├── src/test/
│   ├── mvnw / mvnw.cmd       # Maven wrapper (no global Maven needed)
│   ├── Dockerfile           # Render runtime image
│   └── .env.example
├── docs/
│   ├── architecture.md       # System design + trust boundaries
│   ├── api-documentation.md  # Endpoints + planned contracts
│   ├── deployment.md         # Vercel + Render + Supabase runbook
│   ├── setup-guide.md        # Local setup + troubleshooting
│   ├── project-brief.md      # Problem, users, scope, non-goals, risks
│   ├── roadmap.md            # Staged build plan
│   ├── supabase-setup.md     # Project setup + secret-handling rules
│   ├── sql/
│   │   └── app-role.sql      # Restricted runtime role + RLS policies (manual)
│   └── decisions/
│       └── 0001-tech-stack.md
├── .github/workflows/ci.yml  # Backend + frontend checks on every push
├── render.yaml               # Render blueprint for the API
├── .editorconfig
├── .gitattributes
├── .gitignore
└── README.md
```

---

## Getting started

> Full instructions and troubleshooting: [`docs/setup-guide.md`](docs/setup-guide.md).

```bash
git clone https://github.com/Xiaowei-419/MAKAN-LAAH.git
cd MAKAN-LAAH
```

### Frontend

```bash
cd frontend
cp .env.example .env.local     # optional for local dev (defaults to :8080)
npm install
npm run dev                    # http://localhost:5173
```

### Backend

Requires **Java 21**. The committed Maven wrapper downloads Maven for you.

```bash
cd backend
cp .env.example .env           # optional: only needed for the Supabase profiles
./mvnw spring-boot:run         # http://localhost:8080
```

The default profile boots **without a database**, so the health check and guest
frontend work with no Supabase project.

Verify the API:

```bash
curl http://localhost:8080/api/v1/health
# {"status":"ok","service":"makan-laah-api","version":"0.0.1-SNAPSHOT", ...}

# legacy alias, kept for older deployment checks
curl http://localhost:8080/api/health
```

Open http://localhost:5173 — the home page should show **“API connected”**.

Signed-in endpoints need a Supabase token and only exist under the `supabase`
profile:

```
GET/PUT   /api/v1/profile
GET/POST  /api/v1/saved-places      DELETE /api/v1/saved-places/{placeId}
GET/PUT   /api/v1/preferences
GET/POST  /api/v1/history
```

Without a token they return `401` with a JSON error body. See
[`docs/api-documentation.md`](docs/api-documentation.md).

### Tests

```bash
# Backend: unit + controller tests (database tests skip without a live DB)
cd backend
./mvnw test

# Optional: run the two live Supabase integration tests (creates and removes
# two temporary auth users; never run against production data)
$env:MAKANLAAH_DB_TESTS='true'
./mvnw test -Dtest=UserDataIntegrationTest
Remove-Item Env:\MAKANLAAH_DB_TESTS

# Frontend: Vitest + React Testing Library, then type-check/build and lint
cd frontend
npm run test
npm run build
npm run lint
```

### Database & auth (Supabase / Flyway)

- Schema: `backend/src/main/resources/db/migration/V1__init.sql`
  (`profiles`, `saved_places`, `user_preferences`, `search_history`, unique
  saved-place constraint, indexes, `updated_at` trigger, RLS policies).
- Runtime role: `docs/sql/app-role.sql` creates the restricted `makanlaah_app`
  role with fail-closed RLS policies.
- Migrations are **off by default**. Apply them with the owner profile, then run
  the API with the restricted profile:

  ```bash
  cd backend
  ./mvnw spring-boot:run -Dspring-boot.run.profiles=supabase-migrate   # Flyway
  ./mvnw spring-boot:run -Dspring-boot.run.profiles=supabase           # runtime
  ```

Full steps: [`docs/supabase-setup.md`](docs/supabase-setup.md).

### Requirements

- **Node.js** 20+ (local: v26.13.0)
- **Java 21 LTS** (local: Temurin 21.0.13)
- **Maven** — not required, the `mvnw` wrapper handles it
- **Supabase / PostgreSQL** — required for the `supabase` profile (user data and
  auth); the default build and test run still work without it

### Deployment

CI runs the backend and frontend suites on every push to `main`
(`.github/workflows/ci.yml`), builds the backend Docker image, and smoke-tests
its `/api/v1/health` endpoint.

**Live:**
- Frontend: **https://makan-laah.vercel.app**
- Backend: **https://makan-laah-api.onrender.com** (`GET /api/v1/health`)
- Database/auth: the existing Supabase project and restricted `makanlaah_app` role.

The Render free service sleeps after 15 minutes without traffic; the first request
after that can take about a minute. Full steps, environment variables and production
checks: [`docs/deployment.md`](docs/deployment.md).

---

## Environment variables

Only **placeholder** templates are committed. Real values live in `frontend/.env.local` and `backend/.env` (both git-ignored).

**Frontend** (`frontend/.env.example`): `VITE_API_BASE_URL`, `VITE_SUPABASE_URL`,
`VITE_SUPABASE_ANON_KEY`. Every `VITE_` value is public in the browser bundle.

**Backend** (`backend/.env.example`): `SERVER_PORT`, `GOOGLE_MAPS_API_KEY`,
`SUPABASE_DB_URL`, `SUPABASE_DB_USERNAME`, `SUPABASE_DB_PASSWORD`,
`SUPABASE_JWT_ISSUER_URI`, plus migration-only `SUPABASE_MIGRATION_DB_*` values and
`CORS_ALLOWED_ORIGINS`. `backend/.env` is loaded automatically when the app runs from
the `backend` directory.

Leaving `GOOGLE_MAPS_API_KEY` blank is supported: the app still boots and guest
discovery returns **503 `PROVIDER_NOT_CONFIGURED`** instead of fake results. Add a
Places API (New) enabled key to fetch live restaurants.

**Never commit:** real API keys, database passwords, service-role keys, JWT secrets,
access tokens, or `.env` files.

---

## How we work

| Rule               | Convention                                                     |
| ------------------ | -------------------------------------------------------------- |
| Main branch        | `main` — always working                                        |
| Feature branches   | `feat/short-description`, `fix/short-description`              |
| Commits            | [Conventional Commits](https://www.conventionalcommits.org/)   |
| Secrets            | Only `.env.example` files are committed                        |
| Definition of done | Feature runs locally, is tested, app still works, docs updated |

---

## Roadmap

See [`docs/roadmap.md`](docs/roadmap.md). Current position: **deployed** (frontend on Vercel, backend on Render, database/auth on Supabase; Phases 6–9 include auth, database, live Google data and the explainable recommendation engine).

---

## Team

**Ctrl U**

| Name |
| ---- |
| Phong Xiao Wei |
| Chua Bi Yun |

---

_Private repository during development. All rights reserved._
