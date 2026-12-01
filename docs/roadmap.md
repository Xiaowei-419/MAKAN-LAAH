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
- [x] `GET /api/health` returning app status/version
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

## Phase 6 — Database & data model ⬅️ next

- [ ] Create Supabase project per [`supabase-setup.md`](supabase-setup.md); credentials **locally only**
- [ ] Add JPA, Flyway and PostgreSQL driver to the backend
- [ ] Flyway `V1__init.sql`: `profiles`, `saved_restaurants`, `user_preferences`,
      `search_history`
- [ ] JPA entities + repositories; run migrations against Supabase
- [ ] Seed/demo strategy (deterministic fixtures where useful)

**Exit criteria:** migrations apply cleanly; a repository test reads one table.

---

## Phase 7 — Discovery (Places API)

- [ ] Backend `PlaceClient` + `/api/places/nearby` proxy with validation
- [ ] Response DTOs (never leak raw Google payloads)
- [ ] Recommendation engine v1 (budget + rating + distance)
- [ ] Connect the existing results grid to live data
- [ ] Filters: budget, category, open-now (if available)
- [ ] Loading / empty / error states (already designed in the frontend)

**Exit criteria:** real restaurants render on a phone-sized viewport.

---

## Phase 8 — Journey comparison (Routes API)

- [ ] Backend `RouteClient` + `/api/routes/compare`
- [ ] Compare walking / driving / transit in parallel with timeouts
- [ ] Normalise route summaries (duration, distance, key steps)
- [ ] Power the existing transport comparison card with live routes
- [ ] Add travel time to the recommendation score with reasons
- [ ] Graceful fallback when a mode has no route

**Exit criteria:** judge can compare all three modes for one restaurant.

---

## Phase 9 — Accounts, saved places & preferences

> Auth UX: email + password via Supabase Auth, wired in the frontend. Guest
> browsing must keep working.

- [x] Supabase Auth service + session context on the frontend
- [ ] Backend JWT validation (JWKS) + `@AuthenticationPrincipal`
- [ ] Save/unsave restaurant; list saved places
- [ ] Persist preferences (budget band, default transport) and search history
- [ ] Protect only the personal endpoints

**Exit criteria:** saved place survives reload for a signed-in user; guests unaffected.

---

## Phase 10 — Hardening, deployment & demo

- [ ] Backend unit/integration tests for critical paths
- [ ] Frontend smoke tests + accessibility pass (keyboard, labels, contrast)
- [ ] Responsive QA at 360 px / 768 px / 1280 px
- [ ] Secrets configured in Vercel/Render dashboards (never in Git)
- [ ] Deploy; verify CORS, JWT issuer and Google API quotas in production
- [ ] Demo script + backup screenshots/video
- [ ] Final README with live URLs

**Exit criteria:** app is publicly reachable and the 3-minute demo is rehearsed twice.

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
