# MAKAN LAAH! — System Architecture

- **Status:** Phases 1-9 are implemented. Health, signed-in user data, guest discovery, place details, route comparison and explainable recommendations are live; the final frontend/API reconciliation remains planned (see [`roadmap.md`](roadmap.md)). Live Google data still needs an API key on the backend.
- **Decision record:** [`decisions/0001-tech-stack.md`](decisions/0001-tech-stack.md)

---

## 1. High-level diagram

```
USER
 |
 v
REACT + TYPESCRIPT FRONTEND            (Vite + Bootstrap 5, Vercel)
 |  HTTPS REST API / JSON
 v
JAVA SPRING BOOT BACKEND               (one modular app, Render)
 |---------------------------|
 |                           |
 v                           v
GOOGLE PLACES API        GOOGLE ROUTES API
 |                           |
 v                           v
NEARBY FOOD DATA        WALK / DRIVE / TRANSIT
 |                           |
 +-------------+-------------+
               v
       RECOMMENDATION ENGINE           (Spring service, explainable)
               |
               v
       SUPABASE POSTGRESQL              (application-owned data)

React frontend  <── Supabase Auth (JWT) ──>  Spring validates the JWT
```

**No microservices.** One Spring Boot process contains the web layer, integrations,
recommendation logic and persistence. Modules are Java packages, not services.

---

## 2. Trust and security boundaries

| Boundary | Rule |
| -------- | ---- |
| Browser → Spring | Only HTTPS JSON. Input is untrusted and validated with Jakarta Validation. |
| React → Google | **Forbidden.** React never holds a Google server key or calls Google directly. |
| Spring → Google | Server-side only; keys come from backend environment variables. |
| Spring → Supabase Postgres | JDBC over TLS as the application database user. |
| React → Supabase Auth | Public project URL + anon key only, used for sign-in and session tokens. |
| React → Supabase tables | Not used. Application data is read/written through Spring. |

Because the frontend never queries Postgres directly, **authorization is enforced in
Spring Security**. Supabase Row Level Security is defence-in-depth, not our primary
access control. The backend connects as the restricted `makanlaah_app` role (never a
privileged owner) and sets `app.user_id` transaction-locally from the verified JWT
subject; every SQL query also filters by that user. `service_role` keys are not needed
and must never reach the browser.

Other rules:

- Default-deny security: every endpoint must be explicitly made public.
- Only health and (later) discovery endpoints are public; personal endpoints require a
  valid Supabase JWT.
- Errors never expose stack traces, SQL or provider secrets.
- Logs never contain API keys, JWTs or full provider payloads.

---

## 3. Backend modules (`backend/src/main/java/com/makanlaah`)

| Package | Responsibility | Status |
| ------- | -------------- | ------ |
| `controller` | HTTP endpoints, request binding, response codes. No business logic. | Health live |
| `service` | Business orchestration: discovery, journey comparison, recommendation. | Discovery, routes, recommendation live |
| `service.recommendation` | Deterministic scoring + reasons (Phase 9). | Live (Phase 9) |
| `client` | Google Places / Routes HTTP clients, timeouts, provider error mapping. | Package ready |
| `dto` | API request/response records. Never expose provider payloads or entities. | Health live |
| `entity` | JPA entities mirroring the Flyway schema. | Flyway ready; entities Phase 6 |
| `repository` | Spring Data JPA interfaces, called only by services. | Phase 6 |
| `security` | Security filter chain, JWT validation (Phase 6). | Baseline live |
| `config` | CORS and other infrastructure configuration. | CORS live |
| `exception` | Domain errors + `@RestControllerAdvice`, stable JSON error shape. | Phase 7 |

Layering rule: `controller → service → client / repository`. A controller never calls a
client or repository directly; a client never writes to the database.

### Why these packages exist now

Phase 4 creates the packages (with `package-info.java`) so the architecture is visible
and enforced by review. Empty packages contain no placeholder logic; code arrives with
the feature that needs it.

---

## 4. Frontend modules (`frontend/src`)

| Folder | Responsibility |
| ------ | -------------- |
| `pages/` | Route-level screens (Home, 404; later Discover, Results, Detail). |
| `routes/` | Route table (`AppRoutes.tsx`) — the only place paths are declared. |
| `components/` | Shared presentational UI (navbar, status badge, cards). |
| `features/` | Vertical slices (discovery, journey, saved), each self-contained. |
| `services/` | Typed HTTP calls to Spring. The only place `fetch` is used. |
| `hooks/` | Reusable stateful logic (`useHealth`); no JSX. |
| `lib/` | Pure helpers and configuration (`env.ts`). |
| `types/` | Shared TypeScript contracts mirroring backend DTOs. |
| `styles/` | Global CSS and design tokens. |

Rules:

- Components never hardcode API URLs; they call `services/` which uses `lib/env.ts`.
- No Google SDK, key or direct Google request in the frontend bundle.
- Types are explicit; no `any` in feature code.

---

## 5. Request flows

### 5.1 Guest discovery (Phase 7)

```
Browser
  → POST /api/v1/discovery
  → PlaceController (validates request DTO)
  → DiscoveryService
      → PlaceClient → Google Places API (New) Nearby Search
      → RecommendationService scores each candidate
  → curated response DTOs
Browser renders results (no auth required)
```

No Google key or raw Google JSON crosses to the browser. Caching of place data respects
Google's caching and attribution terms.

### 5.2 Journey comparison (Phase 8)

```
Browser
  → POST /api/v1/routes/compare
  → RouteController
  → JourneyService calls RouteClient for walking, driving and transit
  → normalise to { mode, durationSeconds, distanceMeters, available }
Browser shows three cards side by side
```

Modes run concurrently with per-call timeouts. A missing transit route returns
`available: false` with a message — it must not fail the whole response.

### 5.3 Place recommendation (Phase 9)

```
Browser
  → POST /api/v1/recommendations
  → RecommendationController
  → PlaceRecommendationService
      → PlaceProvider → Google Places details
      → RecommendationService → FoodMatch + reasons
      → RouteProvider → walking / driving / transit durations
      → RecommendationService → per-mode Accessibility + FinalScore
  → place + routes + recommendation DTO
Browser shows food match, component breakdown, reasons and per-mode scores
```

Route failures are contained per mode: the place still renders and the failed mode's
final score is `null`. Discovery reuses the same `RecommendationService`, so card scores
and the details page cannot drift apart.

### 5.4 Signed-in saved place (Phase 6)

```
Browser signs in with Supabase Auth → receives access token (JWT)
Browser → POST /api/v1/saved-places  (Authorization: Bearer <token>)
  → SecurityConfig validates signature + issuer + expiry via Supabase JWKS
  → SavedPlaceController extracts user id from the token subject
  → SavedPlaceService sets app.user_id for the transaction
  → SavedPlaceRepository → Supabase PostgreSQL (restricted role + RLS)
```

Guest users skip this path entirely. Discovery stays public.

---

## 6. Recommendation engine (Phase 9)

Design goals: **transparent, deterministic, explainable**. All components are
normalised to 0–100.

```
FoodMatch  = 0.35·C + 0.30·B + 0.20·R + 0.15·D
Accessibility(mode) = max(0, 100 × (1 − travelDuration / targetDuration))
FinalScore(mode)    = 0.70·FoodMatch + 0.30·Accessibility(mode)
```

- `C` cuisine match, `B` budget suitability, `R` rating, `D` distance suitability.
- Target durations are product settings: WALK 30 min, DRIVE 40 min, TRANSIT 60 min.
- A separate final score is calculated per transport mode.

Output:

```json
{
  "foodMatchScore": 91.6,
  "components": {
    "cuisine": 100.0,
    "budget": 100.0,
    "rating": 90.0,
    "distance": 57.3
  },
  "finalScores": [
    { "mode": "WALK", "accessibilityScore": 56.7, "finalScore": 81.1 }
  ],
  "reasons": [
    "Matches your malaysian restaurant search.",
    "Rated 4.5/5 from 120 reviews.",
    "640 m away in a straight line.",
    "13 min walking route."
  ]
}
```

Rules:

- Weights and travel targets live in `RecommendationWeights` and are unit-tested; no
  black-box ML.
- Missing components are removed and the remaining weights renormalised. A score is
  shown only with at least two informative signals and at least one quality signal
  (rating or distance).
- Every score must be explainable in one sentence for the demo.
- **Never invent prices.** Missing price → “Price unknown”, and no claim that the
  place fits the budget.
- Missing route → “Unavailable”; never score with a fabricated duration.
  `finalScore` is `null` when food match or accessibility is unavailable.
- Straight-line distance and route distance are labelled separately.
- Missing ratings/inputs degrade gracefully and visibly, never crash or guess.

---

## 7. Non-functional requirements

| Concern | Decision |
| ------- | -------- |
| Availability | Single backend instance is acceptable for the MVP. |
| Timeouts | Every outbound call has a bounded timeout; failures map to clear API errors. |
| Performance | DB queries indexed; external results limited/paginated; no N+1 queries. |
| Observability | Spring logs request ids and provider latency; no secrets in logs. |
| Accessibility | Semantic HTML, labels, keyboard navigation, visible focus. |
| Mobile | Mobile-first at 360 px and up. |
| Secrets | Backend env vars only; `.env.example` contains placeholders. |

---

## 8. Explicit non-goals

- Microservices, message queues or service discovery.
- Real payments, ordering or delivery.
- User-written reviews/ratings in the MVP.
- Native mobile apps.
- Direct browser access to Google APIs or Supabase tables.
- Storing Google place data beyond what their terms allow.

---

## 9. Change process

1. Propose the change in an ADR under `docs/decisions/`.
2. Update this document and affected DTO/API docs.
3. Implement in a feature branch with tests.
4. Keep `main` deployable after every merge.
