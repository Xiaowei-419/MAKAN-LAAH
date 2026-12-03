# MAKAN LAAH! — Roadmap

**Guiding principle:** ship a thin slice end-to-end first, then add features.
Every phase ends with a working app, tests passing, and a meaningful commit.

> Stack is fixed in [`decisions/0001-tech-stack.md`](decisions/0001-tech-stack.md).
> Scope lives in [`project-brief.md`](project-brief.md); system design in
> [`architecture.md`](architecture.md).

---

## Phase 0 — Repository foundation ✅

- [x] Connect GitHub and create private repo `MAKAN-LAAH`
- [x] `.gitignore`, `.env.example`, editor config, README
- [x] Initial commit and push

---

## Phase 1 — Product definition ✅ (mostly)

- [x] Problem statement, target users, differentiator
- [x] MVP vs. out-of-scope features
- [x] Fixed stack recorded as ADR 0001
- [x] Persistence entities identified
- [ ] Low-fidelity wireframes for the 3 core screens (discover, results, detail/journey)
- [ ] Confirm demo success criteria with the whole team
- [ ] Open questions in the brief resolved

**Exit criteria:** every teammate can explain the demo story and the MVP boundary.

---

## Phase 2 — Project skeleton ✅

**Backend**

- [x] Spring Boot 4.2 on Java 21, Maven wrapper
- [x] `GET /api/v1/health` returning app status/version (legacy `/api/health` alias kept)
- [x] CORS for `localhost:5173` and `127.0.0.1:5173`
- [x] Default-deny security; public health endpoint
- [x] Environment-driven config (`SERVER_PORT`, `CORS_ALLOWED_ORIGINS`)

**Frontend**

- [x] Vite + React 19 + TypeScript, Bootstrap 5, React Router
- [x] Mobile-first shell: navbar, hero, how-it-works, footer, 404
- [x] Typed API service + live health badge (timeout and retry)

**Exit criteria met:** both apps run locally; the frontend reaches the backend.

---

## Phase 3 — System architecture ✅

- [x] Document the request flows and trust boundaries in [`architecture.md`](architecture.md)
- [x] Define module responsibilities for frontend and backend
- [x] Enforce backend-only Google API access (keys never in React)
- [x] Keep one modular Spring Boot application (no microservices)
- [x] Design the recommendation engine as an explainable service module
- [x] Define guest-first access rules

**Exit criteria met:** every teammate can point to where a request is handled and where
secrets live.

---

## Phase 4 — GitHub project structure ✅

- [x] Frontend folders: `components`, `pages`, `routes`, `services`, `features`,
      `hooks`, `lib`, `types`, `styles`
- [x] Backend packages under `com.makanlaah`: `config`, `controller`, `service`,
      `client`, `dto`, `entity`, `repository`, `security`, `exception`
- [x] Docs: architecture, API documentation, setup guide
- [x] Re-verify backend tests, frontend lint/build

**Exit criteria met:** structure matches the agreed tree; both apps still run.

---

## Phase 5 — Frontend experience ✅

- [x] Malaysian food theme, responsive design system, mobile-first layout
- [x] Pages: Home, Discover, Results, Restaurant details + journey comparison,
      Saved places, Login, Signup, 404
- [x] Accessible area combobox, current-location fallback, budget / category /
      open-now / transport filters carried in the URL
- [x] Typed API services with honest loading, empty, error and setup states —
      no fabricated restaurants, ratings, prices or travel times
- [x] Supabase Auth wiring with a guest-first route guard
- [x] Route-level code splitting; lint clean and production build passing
- [ ] Connect the screens to live endpoints (unblocks as Phases 7–9 land)

**Exit criteria met:** every MVP screen renders on phone and desktop, and the
whole journey is clickable end-to-end with truthful setup states.

---

## Phase 6 — Supabase database & auth ✅

**Foundation prepared in the first task:**

- [x] Flyway `V1__init.sql`: `profiles`, `saved_places`, `user_preferences`,
      `search_history`
- [x] `UNIQUE (user_id, place_id)` duplicate prevention + query indexes
- [x] `updated_at` trigger for `user_preferences`
- [x] RLS enabled **and forced** on all user-owned tables; own-row policies for
      `authenticated`
- [x] Restricted `makanlaah_app` role script with fail-closed
      `app.user_id` policies (`docs/sql/app-role.sql`)
- [x] Profile-gated database config: default boot stays DB-free; `supabase`
      (runtime, restricted role) and `supabase-migrate` (owner, Flyway)

**Remaining manual + code work:**

- [x] Create the Supabase project and run the migration
      ([`supabase-setup.md`](supabase-setup.md))
- [x] Provision `makanlaah_app`, set its password, verify grants
- [x] Validate Supabase JWTs in Spring (issuer + JWKS); derive identity from `sub`
- [x] JPA entities + repositories for the four tables (JPA starter added)
- [x] Set `app.user_id` transaction-locally and scope every backend query by user
- [x] Test duplicate prevention and cross-user isolation against the real database

**Delivered endpoints:** `GET/PUT /api/v1/profile`, `GET/POST/DELETE
/api/v1/saved-places`, `GET/PUT /api/v1/preferences`, `GET/POST /api/v1/history`.
The database integration test is skipped by default and runs with
`MAKANLAAH_DB_TESTS=true` (see `docs/supabase-setup.md`).

**Exit criteria met:** two users cannot read each other's rows, duplicate saves are
rejected, and a saved place survives reload (verified against Supabase).

---

## Phase 7 - Google Places API integration (implemented; live key pending)

- [x] Server-side Places API (New) Nearby Search client with field masks
- [x] `POST /api/v1/discovery`, `GET /api/v1/places/nearby` and `GET /api/v1/places/{placeId}`
- [x] Curated DTOs (never leak raw Google payloads)
- [x] Required fields: place ID, display name, address, coordinates, primary type,
      rating, opening hours when needed/available
- [x] Loading / empty / error states (already designed in the frontend)
- [x] Connect the existing results grid and details page to live data

**Verification:** 42 backend tests pass (2 database tests skipped by default), the
frontend builds and lints, and an end-to-end smoke test against a local mock provider
passes. The live Google call is **not yet verified** because `GOOGLE_MAPS_API_KEY` is
empty; add it and rerun the manual checks in `docs/api-documentation.md`.

**Exit criteria:** real restaurants render on a phone-sized viewport, and missing data
stays visibly missing. *Pending a real Google API key.*

---

## Phase 8 — Google Routes API integration ✅

- [x] Compute Routes client for `WALK`, `DRIVE`, `TRANSIT`
- [x] `POST /api/v1/routes/compare` using the user's origin and the real destination
- [x] Real duration/distance only; `available: false` when no route is returned
- [x] Routes are computed on demand for one restaurant, so the results grid never
      fans out into dozens of provider calls
- [x] Power the existing transport comparison card with live routes
- [x] Handle timeouts and provider failures without fabrication

**Exit criteria:** a judge can compare all three modes for one restaurant, and an
unavailable mode is clearly labelled.

---

## Phase 9 — Recommendation algorithm

- [x] Normalised 0–100 components:
      `FoodMatch = 0.35C + 0.30B + 0.20R + 0.15D`
- [x] `Accessibility(mode) = max(0, 100 × (1 − duration / target))`
      with targets WALK 30 min, DRIVE 40 min, TRANSIT 60 min
- [x] `FinalScore(mode) = 0.70 × FoodMatch + 0.30 × Accessibility(mode)`
- [x] Explain why each place is recommended
- [x] Never invent prices; unknown price means "Price unknown" and no budget claim
- [x] Distinguish straight-line distance from route distance
- [x] Handle missing ratings/routes transparently

**Exit criteria:** scores are reproducible, auditable, and every number has a real
source.

---

## Phase 10 — Spring Boot REST API

- [x] `GET /api/v1/health`
- [x] Baseline CORS + default-deny security
- [x] `POST /api/v1/discovery`
- [x] `GET /api/v1/places/nearby`
- [x] `POST /api/v1/routes/compare`
- [x] `GET /api/v1/places/{placeId}`
- [x] `POST /api/v1/recommendations` (public; food match + per-mode scores)
- [x] `GET/POST /api/v1/saved-places`
- [x] `DELETE /api/v1/saved-places/{placeId}`
- [x] `GET/POST /api/v1/history`
- [x] `GET/PUT /api/v1/profile` and `GET/PUT /api/v1/preferences`
- [x] Request/response DTOs, validation, error envelope, logging, timeouts,
      correct status codes
- [x] Never expose raw provider responses

**Exit criteria:** every documented endpoint behaves as specified, including error
paths.

---

## Phase 11 — API keys and environment configuration

- [x] Public frontend template: `VITE_API_BASE_URL`, `VITE_SUPABASE_URL`,
      `VITE_SUPABASE_ANON_KEY`
- [x] Backend template: `SERVER_PORT`, `GOOGLE_MAPS_API_KEY`, `SUPABASE_DB_*`,
      `SUPABASE_JWT_ISSUER_URI`
- [x] `.env` files git-ignored; no real credentials committed
- [x] Documented that every `VITE_` value is public
- [ ] Configure real values in hosting dashboards (Phase 13)

**Exit criteria:** a fresh clone can be configured from the templates without reading
source code.

---

## Phase 12 — Testing

- [x] Existing backend tests: context load + health controller
- [x] Frontend smoke suite previously run manually (navigation, validation,
      responsive layout, geolocation, API states)
- [x] Frontend Vitest + React Testing Library tests (7 files, 26 tests; format,
      cards, transport comparison, recommendation hook/service, results and
      details pages)
- [x] Backend discovery/routes/recommendation/validation/auth tests (JUnit 5,
      Mockito, Spring Boot Test)
- [x] Database tests: creation, insertion, duplicates, isolation, access control
      — verified live on 2026-12-03 with `MAKANLAAH_DB_TESTS=true` (2/2 passed
      against hosted Supabase; creates and removes two temporary auth users)
- [x] Run every test suite locally before the next phase (`mvnw test`,
      `npm run test`, `npm run build`, `npm run lint`) and in GitHub Actions
      (`.github/workflows/ci.yml`)

**Exit criteria:** tests actually executed and passing; no unverified “it works”.

---

## Phase 13 — Deployment

- [x] Deployment configs committed: `frontend/vercel.json`,
      `backend/Dockerfile`, `render.yaml`, CI workflow and
      [`deployment.md`](deployment.md); CI builds the image and smoke-tests
      `/api/v1/health`
- [x] Frontend on Vercel (API URL, Supabase URL + anon key) —
      <https://makan-laah.vercel.app>
- [x] Backend on Render (`GOOGLE_MAPS_API_KEY`, `SUPABASE_DB_*`,
      `SUPABASE_JWT_ISSUER_URI`, production CORS origin) —
      <https://makan-laah-api.onrender.com>
- [x] Supabase hosted PostgreSQL; migrations applied and the restricted
      `makanlaah_app` role verified by the live integration tests
- [x] Verify production database isolation and HTTPS on every hop (health, CORS,
      guest discovery, routes, `401` without a token)
- [x] Update README with live URLs

**Exit criteria:** the app is publicly reachable and user isolation is verified in
production.

---

## Phase 14 — Development rules

- [ ] Inspect the repo before changes; never destroy working code without explaining
- [ ] One feature at a time; explain multi-file changes
- [ ] Beginner-friendly explanations; clean TypeScript without unnecessary `any`
- [ ] No hardcoded keys; no fabricated restaurants, prices, routes or scores
- [ ] Guest discovery stays login-free
- [ ] Fix builds/errors before continuing
- [ ] Commit working milestones; update README when setup changes
- [ ] Use current official docs for APIs/pricing
- [ ] Do not claim deployment/integration/testing is complete unless verified

**Exit criteria:** every phase above was delivered under these rules.

---

## Risks to watch

| Risk | Mitigation |
| ---- | ---------- |
| Google API billing/quota surprises | Server-side caching, debounce, budget alerts |
| Transit routes missing in some areas | Clear fallback message; compare available modes |
| Render cold starts during demo | Warm up before presenting / keep-alive ping |
| Supabase free-tier limits | Indexed queries, small payloads, pagination |
| Spring Boot 4 docs lag behind tutorials | Follow official Spring docs; avoid 3.x snippets |
| OneDrive sync interfering with builds | Exclude repo folder from OneDrive sync |
