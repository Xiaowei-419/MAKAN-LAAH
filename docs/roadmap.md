# MAKAN LAAH! — Roadmap

**Guiding principle:** ship a thin slice end-to-end first, then add features.
Every phase ends with a working app, tests passing, and a meaningful commit.

> Stack is fixed in [`decisions/0001-tech-stack.md`](decisions/0001-tech-stack.md).
> Scope and rules live in [`project-brief.md`](project-brief.md).

---

## Phase 0 — Repository foundation ✅

- [x] Connect GitHub and create private repo `MAKAN-LAAH`
- [x] `.gitignore`, `.env.example`, editor config, README
- [x] Initial commit and push

---

## Phase 1 — Product definition & architecture ✅ (mostly)

- [x] Problem statement, target users, differentiator
- [x] MVP vs. out-of-scope features
- [x] Fixed stack recorded as ADR 0001
- [x] Persistence entities identified
- [ ] Low-fidelity wireframes for the 3 core screens (discover, results, detail/journey)
- [ ] Confirm demo success criteria with the whole team
- [ ] Open questions in the brief resolved

**Exit criteria:** every teammate can explain the demo story and the MVP boundary.

---

## Phase 2 — Project skeleton (no business features) ⬅️ next

**Backend**

- [ ] Generate Spring Boot 4.2 project (Java 21, Maven) with Web, Validation, JPA,
      Security, OAuth2 Resource Server, PostgreSQL, Flyway
- [ ] Add `GET /api/health` returning app status/version
- [ ] Configure CORS for the Vite dev origin
- [ ] Load config from environment variables; fail fast on missing required values

**Frontend**

- [ ] Scaffold Vite + React + TypeScript
- [ ] Add Bootstrap 5, React Router, base layout and mobile-first shell
- [ ] API client hitting `GET /api/health`; show "connected" state

**Exit criteria:** `npm run dev` and `./mvnw spring-boot:run` both work; frontend can
reach the backend health endpoint; one commit per concern.

---

## Phase 3 — Database & data model

- [ ] Create Supabase project; store credentials **locally only**
- [ ] Flyway `V1__init.sql`: `profiles`, `saved_restaurants`, `user_preferences`,
      `search_history`
- [ ] JPA entities + repositories; run migrations against Supabase
- [ ] Seed/demo strategy (deterministic fixture data where useful)

**Exit criteria:** migrations apply cleanly; a test endpoint reads one table.

---

## Phase 4 — Discovery (Places API)

- [ ] Backend endpoint: nearby search proxy with input validation
- [ ] Response DTOs (never leak raw Google payloads)
- [ ] Frontend: location capture/fallback, results grid, price + rating + distance
- [ ] Filters: budget, category, open-now (if available)
- [ ] Loading / empty / error states

**Exit criteria:** real restaurants render on a phone-sized viewport.

---

## Phase 5 — Journey comparison (Routes API)

- [ ] Backend endpoint: compare walking/driving/transit for one destination
- [ ] Normalise route summaries (duration, distance, key steps)
- [ ] Frontend: transport toggle + side-by-side comparison card
- [ ] Explainable recommendation score (budget + time + rating)
- [ ] Graceful fallback when a mode has no route

**Exit criteria:** judge can compare all three modes for one restaurant.

---

## Phase 6 — Accounts, saved places & preferences

> Auth UX is **to be decided** (email OTP vs. Google). Guest browsing must keep working.

- [ ] Supabase Auth integration on the frontend
- [ ] Backend JWT validation (JWKS) + `@AuthenticationPrincipal`
- [ ] Save/unsave restaurant; list saved places
- [ ] Persist preferences (budget band, default transport) and search history
- [ ] Protect only the personal endpoints

**Exit criteria:** saved place survives reload for a signed-in user; guests unaffected.

---

## Phase 7 — Hardening, deployment & demo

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
