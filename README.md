# MAKAN LAAH! 🍜

> **Find food. Compare journeys. Choose your makan.**

**IlmuCode Hackathon project** · Status: **Phase 5 complete — full frontend experience implemented**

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
│   │   ├── config/           # CORS
│   │   ├── controller/       # GET /api/health
│   │   ├── service/          # Business logic (Phase 7+)
│   │   ├── client/           # Google API clients (Phase 7+)
│   │   ├── dto/              # API response records
│   │   ├── entity/           # JPA entities (Phase 6)
│   │   ├── repository/       # Spring Data repositories (Phase 6)
│   │   ├── security/         # Default-deny + JWT (Phase 9)
│   │   ├── exception/        # Error handling (Phase 7)
│   │   └── MakanLaahApplication.java
│   ├── src/main/resources/
│   │   ├── application.yml
│   │   └── db/migration/     # Flyway (Phase 6)
│   ├── src/test/
│   ├── mvnw / mvnw.cmd       # Maven wrapper (no global Maven needed)
│   └── .env.example
├── docs/
│   ├── architecture.md       # System design + trust boundaries
│   ├── api-documentation.md  # Endpoints + planned contracts
│   ├── setup-guide.md        # Local setup + troubleshooting
│   ├── project-brief.md      # Problem, users, scope, non-goals, risks
│   ├── roadmap.md            # Staged build plan
│   ├── supabase-setup.md     # Project setup + secret-handling rules
│   └── decisions/
│       └── 0001-tech-stack.md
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
cp .env.example .env           # not required yet — the database arrives in Phase 6
./mvnw spring-boot:run         # http://localhost:8080
```

Verify the API:

```bash
curl http://localhost:8080/api/health
# {"status":"ok","service":"makan-laah-api","version":"0.0.1-SNAPSHOT", ...}
```

Open http://localhost:5173 — the home page should show **“API connected”**.

### Requirements

- **Node.js** 20+ (local: v26.13.0)
- **Java 21 LTS** (local: Temurin 21.0.13)
- **Maven** — not required, the `mvnw` wrapper handles it
- **Supabase / PostgreSQL** — added in Phase 6

---

## Environment variables

Only **placeholder** templates are committed. Real values live in `frontend/.env.local` and `backend/.env` (both git-ignored).

**Frontend** (`frontend/.env.example`): API base URL, Supabase URL + anon key, optional Maps browser key.

**Backend** (`backend/.env.example`): database connection, Supabase JWT issuer/JWKS, Google Places + Routes API keys, allowed CORS origins.

**Never commit:** real API keys, database passwords, service-role keys, JWT secrets, access tokens, or `.env` files.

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

See [`docs/roadmap.md`](docs/roadmap.md). Current position: **Phase 6 — database & data model** (Phase 5 frontend is complete).

---

## Team

| Name | Role |
| ---- | ---- |
| _TBD_ | _TBD_ |

---

_Private repository during development. All rights reserved._
