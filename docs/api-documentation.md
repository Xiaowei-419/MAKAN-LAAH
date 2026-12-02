# MAKAN LAAH! — API Documentation

**Base URL (local):** `http://localhost:8080`
**Canonical prefix:** `/api/v1`
**Format:** JSON, UTF-8
**Timestamps:** ISO-8601 UTC (e.g. `2026-12-01T07:57:14.533Z`)

> **Implementation status:** `GET /api/v1/health`, the Phase 6 signed-in
> endpoints (profile, saved places, preferences, search history), and the Phase 7
> guest discovery/place-details endpoints exist today.
> Endpoints marked **Planned** are contracts we are building towards; their shapes
> may change until the phase that implements them is complete. Nothing below is a
> promise that an endpoint works yet.
>
> `GET /api/health` is kept as a **legacy alias** so older health checks keep working.

---

## 1. Authentication

| Audience | Endpoints | Mechanism |
| -------- | --------- | --------- |
| Guest | Health, discovery, place details, route comparison | No auth |
| Signed-in user | Saved places, history | `Authorization: Bearer <supabase-access-token>` |

Spring validates the Supabase JWT (issuer, `aud=authenticated`, expiry and
signature via the project JWKS) on every protected request. The user id is always
the token subject (`sub`); the backend never accepts a user id from the request
body. Database access runs as the restricted `makanlaah_app` role with
`app.user_id` set transaction-locally, so RLS fails closed as a second layer.

---

## 2. Conventions

- All errors return a JSON body (no HTML error pages).
- Unknown API routes are currently **denied** by the default-deny policy; public
  endpoints are added explicitly.
- Client input is validated with Jakarta Bean Validation; invalid input returns **400**.
- Provider failures return **502** without leaking the provider response.
- Dates use ISO-8601; durations are **seconds**; distances are **metres**.
- Missing data is returned as `null` / `available: false`, never invented.

### Error envelope

Every error, including 401/403 from the security filters, returns:

```json
{
  "timestamp": "2026-12-01T08:00:00Z",
  "status": 400,
  "code": "INVALID_REQUEST",
  "message": "lat must be between -90 and 90",
  "path": "/api/v1/discovery"
}
```

Current codes: `UNAUTHORIZED`, `INVALID_TOKEN`, `FORBIDDEN`, `INVALID_REQUEST`,
`MALFORMED_JSON`, `NOT_FOUND`, `METHOD_NOT_ALLOWED`,
`DUPLICATE_SAVED_PLACE`, `DATA_CONFLICT`, `PROVIDER_NOT_CONFIGURED`,
`PLACE_PROVIDER_ERROR`, `INTERNAL_ERROR`.

---

## 3. Implemented endpoints

### `GET /api/v1/health`

Liveness check used by the frontend status badge and deployment health checks.

**Auth:** none
**Success:** `200 OK`

```bash
curl http://localhost:8080/api/v1/health
```

```json
{
  "status": "ok",
  "service": "makan-laah-api",
  "version": "0.0.1-SNAPSHOT",
  "timestamp": "2026-12-01T07:57:14.533775300Z"
}
```

| Field | Type | Notes |
| ----- | ---- | ----- |
| `status` | string | `ok` when the app is up |
| `service` | string | Stable service identifier |
| `version` | string | Build/app version |
| `timestamp` | string | Server time, UTC |

The endpoint does **not** require the database, so it can be used to check that the
Spring app is alive even before Supabase credentials are configured.

**CORS:** allowed origins come from `CORS_ALLOWED_ORIGINS` (default
`http://localhost:5173,http://127.0.0.1:5173`).

### 3.2 Profile (auth required)

| Method | Path | Purpose |
| ------ | ---- | ------- |
| `GET` | `/api/v1/profile` | Return the caller's profile, creating an empty row on the first call |
| `PUT` | `/api/v1/profile` | Upsert `displayName` (max 80 characters; blank clears it) |

```json
{ "id": "<uuid>", "displayName": "Aiman", "createdAt": "2026-12-01T08:00:00Z" }
```

### 3.3 Saved places (auth required)

| Method | Path | Purpose |
| ------ | ---- | ------- |
| `GET` | `/api/v1/saved-places` | List the caller's saved places |
| `POST` | `/api/v1/saved-places` | Save `{ "placeId": "ChIJ...", "note": "optional" }` → **201** |
| `DELETE` | `/api/v1/saved-places/{placeId}` | Remove the caller's save → **204** |

```json
{
  "results": [
    { "id": "<uuid>", "placeId": "ChIJ...", "note": null, "createdAt": "2026-12-01T08:00:00Z" }
  ],
  "count": 1
}
```

A duplicate save returns **409** `DUPLICATE_SAVED_PLACE`. Ownership always comes from
the JWT subject; `UNIQUE (user_id, place_id)` and RLS enforce it in the database too.
Display fields (name/address/rating) are not stored yet — they arrive with live
provider data in Phase 7/10.

### 3.4 Preferences (auth required)

| Method | Path | Purpose |
| ------ | ---- | ------- |
| `GET` | `/api/v1/preferences` | Return preferences, or empty defaults when none exist |
| `PUT` | `/api/v1/preferences` | Upsert the caller's preferences |

```json
{
  "preferredFoodTypes": ["mamak", "chinese"],
  "defaultBudget": 25.00,
  "maxRadiusM": 1200,
  "preferredModes": ["WALK", "DRIVE"]
}
```

`defaultBudget` must be ≥ 0 with at most 2 decimals; `maxRadiusM` must be 1–50000;
lists are validated for length. Unknown keys in `selectedFilters` are stored as jsonb.

### 3.5 Search history (auth required)

| Method | Path | Purpose |
| ------ | ---- | ------- |
| `GET` | `/api/v1/history?limit=20` | Recent searches, newest first; `limit` is clamped to 1–50 |
| `POST` | `/api/v1/history` | Record `{ "searchLabel": "...", "selectedFilters": { ... } }` → **201** |

```json
{
  "results": [
    { "id": "<uuid>", "searchLabel": "nasi kandar", "selectedFilters": { "budget": 2 }, "createdAt": "2026-12-01T08:00:00Z" }
  ],
  "count": 1
}
```

---

### 3.6 Guest discovery (public)

| Method | Path | Purpose |
| ------ | ---- | ------- |
| `POST` | `/api/v1/discovery` | Discovery with a JSON request body |
| `GET` | `/api/v1/places/nearby` | Query-string alias used by the results grid |

`POST /api/v1/discovery` body:

```json
{
  "origin": { "lat": 3.139, "lng": 101.6869 },
  "radiusMeters": 1500,
  "budget": 2,
  "foodTypes": ["malaysian_restaurant", "chinese_restaurant"],
  "openNow": true,
  "transportModes": ["WALK", "DRIVE", "TRANSIT"]
}
```

The `GET` alias takes the same values as query parameters: `lat` (required),
`lng` (required), `radiusMeters` (default 1500), `budget` (1-4), `category` (one
place type), and `openNow` (default false).

Response (`200 OK`):

```json
{
  "results": [
    {
      "placeId": "ChIJ...",
      "name": "Example Nasi Kandar",
      "category": "malaysian_restaurant",
      "address": "Jalan Example, Kuala Lumpur",
      "rating": 4.5,
      "reviewCount": 120,
      "priceLevel": 1,
      "distanceMeters": 640,
      "openNow": true,
      "photoUrl": null,
      "lat": 3.14,
      "lng": 101.69,
      "score": 91.6,
      "reasons": [
        "Matches your malaysian restaurant search.",
        "Fits your moderate budget (Google price level 2).",
        "Rated 4.5/5 from 120 reviews.",
        "640 m away in a straight line."
      ]
    }
  ],
  "count": 1
}
```

Rules:

- `foodTypes` / `category` must be Google Places (New) Table A food types
  (`restaurant`, `cafe`, `malaysian_restaurant`, ...). An unsupported value returns
  **400** instead of being silently dropped.
- With no food type, the server searches a small set of food types, not every place.
- `budget` keeps only places whose reported `priceLevel` matches. A place with no
  price level is excluded while the filter is active; it is never assumed to be cheap.
- `openNow` keeps only places Google reports as open; unknown opening state is excluded.
- `distanceMeters` is the straight-line (haversine) distance from the origin, not a
  travel route. Route distances come from `/api/v1/routes/compare`.
- `score` and `reasons` are populated by the deterministic recommendation engine
  (section 3.8). A `null` score means fewer than two real signals were available, not
  that the place scored zero. `photoUrl` stays `null` until a backend photo proxy exists,
  so the Google key never reaches the browser.
- When no API key is configured the endpoint returns **503**
  `PROVIDER_NOT_CONFIGURED`. Provider failures return **502** `PLACE_PROVIDER_ERROR`.

### 3.7 Place details (public)

`GET /api/v1/places/{placeId}`

```json
{
  "placeId": "ChIJ...",
  "name": "Example Nasi Kandar",
  "category": "malaysian_restaurant",
  "address": "Jalan Example, Kuala Lumpur",
  "rating": 4.5,
  "reviewCount": 120,
  "priceLevel": 1,
  "distanceMeters": null,
  "openNow": true,
  "photoUrl": null,
  "lat": 3.14,
  "lng": 101.69,
  "score": null,
  "reasons": null,
  "phoneNumber": "03-1234 5678",
  "website": "https://example.test",
  "mapsUrl": "https://maps.google.com/?cid=123",
  "openingHours": ["Monday: 10:00 AM - 10:00 PM"]
}
```

Only curated fields are returned; raw Google JSON is never exposed. Unknown place ids
return **404** `NOT_FOUND`. Missing or malformed ids return **400** `INVALID_REQUEST`.

### 3.8 Place recommendation (public)

`POST /api/v1/recommendations`

Public, like discovery. The backend fetches place details and real route durations,
then returns the deterministic score and its reasons.

```json
{
  "placeId": "ChIJ...",
  "origin": { "lat": 3.139, "lng": 101.6869 },
  "preferences": {
    "budget": 2,
    "foodTypes": ["malaysian_restaurant"],
    "radiusMeters": 1500
  },
  "modes": ["WALK", "DRIVE", "TRANSIT"]
}
```

`origin`, `preferences` and `modes` are optional. Without `origin`, place details and the
food match are still returned, but every travel score is `null` and no route is guessed.
An unknown mode or food type returns **400** `INVALID_REQUEST`.

Response (`200 OK`):

```json
{
  "place": { "...": "same shape as section 3.7" },
  "routes": [
    {
      "mode": "WALK",
      "available": true,
      "durationSeconds": 780,
      "distanceMeters": 950,
      "summary": null,
      "message": null
    }
  ],
  "recommendation": {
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
      "Fits your moderate budget (Google price level 2).",
      "Rated 4.5/5 from 120 reviews.",
      "640 m away in a straight line.",
      "13 min walking route."
    ]
  }
}
```

Rules:

- Every component is 0-100 or `null`. Missing inputs are removed and the remaining
  weights are renormalised; they are never treated as zero.
- `foodMatchScore` is `null` unless at least two informative signals and at least one
  quality signal (rating or distance) are available.
- `finalScore = 0.70 x foodMatchScore + 0.30 x accessibilityScore`. It is `null` when
  either input is unavailable.
- Route failures degrade per mode: the place still returns, that route is
  `available: false`, and its final score is `null`. The stricter
  `/api/v1/routes/compare` keeps its **502/503** contract.
- Unknown price adds "Price unknown" and never claims a budget fit.
- `place.distanceMeters` is straight-line distance; `routes[].distanceMeters` is route
  distance. They are labelled separately in the UI.

---

## 4. Planned endpoints

Discovery, place details, recommendations and route comparison are implemented
(sections 3.6, 3.7, 3.8 and 4.1). The remaining contracts below are still planned.

### 4.1 Route comparison — implemented

`POST /api/v1/routes/compare`

`modes` is optional and defaults to all three. An unknown mode is a `400`.
Requests are public, like discovery.

```json
{
  "origin": { "lat": 3.139, "lng": 101.6869 },
  "destination": { "lat": 3.145, "lng": 101.692 },
  "modes": ["WALK", "DRIVE", "TRANSIT"]
}
```

Response:

```json
{
  "origin": { "lat": 3.139, "lng": 101.6869 },
  "destination": { "lat": 3.145, "lng": 101.692 },
  "modes": [
    { "mode": "WALK", "available": true, "durationSeconds": 480, "distanceMeters": 640, "summary": null, "message": null },
    { "mode": "DRIVE", "available": true, "durationSeconds": 300, "distanceMeters": 2100, "summary": null, "message": null },
    { "mode": "TRANSIT", "available": false, "durationSeconds": null, "distanceMeters": null, "summary": null, "message": "No transit route found." }
  ]
}
```

A missing mode is `available: false`, not a 500 and not a fabricated duration.
When no key is configured the endpoint returns **503** `PROVIDER_NOT_CONFIGURED`;
provider failures and timeouts return **502** `ROUTE_PROVIDER_ERROR`.

### 4.2 Saved places and history — implemented

See sections 3.3 and 3.5. Remaining Phase 10 work: connect the React screens and add
display snapshots (name/address/rating) to the saved response.

### 4.3 Status codes

| Code | Meaning |
| ---- | ------- |
| 200 | Success |
| 201 | Created (save) |
| 204 | Deleted |
| 400 | Validation failure |
| 401 | Missing/invalid bearer token |
| 403 | Authenticated but not allowed |
| 404 | Unknown resource |
| 409 | Duplicate saved place |
| 429 | Rate limited (planned) |
| 500 | Unexpected server error (no details leaked) |
| 502 | Google provider failure |
| 503 | Provider key not configured |

---

## 5. Versioning

- `/api/v1` is the canonical API prefix.
- `/api/health` remains as a legacy alias only; new clients use `/api/v1/health`.
- Changes are additive where possible.
- Breaking changes require an ADR and a coordinated frontend update.

---

## 6. Manual checks

```bash
# Health (canonical + legacy alias)
curl -i http://localhost:8080/api/v1/health
curl -i http://localhost:8080/api/health

# Guest discovery (real results need GOOGLE_MAPS_API_KEY; otherwise 503)
curl -i "http://localhost:8080/api/v1/places/nearby?lat=3.139&lng=101.6869&radiusMeters=1500"
curl -i -X POST http://localhost:8080/api/v1/discovery \
  -H "Content-Type: application/json" \
  -d '{"origin":{"lat":3.139,"lng":101.6869},"radiusMeters":1500}'
curl -i http://localhost:8080/api/v1/places/ChIJ...
# CORS preflight
curl -i -X OPTIONS http://localhost:8080/api/v1/health \
  -H "Origin: http://localhost:5173" \
  -H "Access-Control-Request-Method: GET"
```

Automated backend tests run with:

```bash
cd backend
./mvnw test
```
