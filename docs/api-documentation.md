# MAKAN LAAH! — API Documentation

**Base URL (local):** `http://localhost:8080`
**Canonical prefix:** `/api/v1`
**Format:** JSON, UTF-8
**Timestamps:** ISO-8601 UTC (e.g. `2026-12-01T07:57:14.533Z`)

> **Implementation status:** only `GET /api/v1/health` exists today. Endpoints marked
> **Planned** are contracts we are building towards; their shapes may change until the
> phase that implements them is complete. Nothing below is a promise that the endpoint
> works yet.
>
> `GET /api/health` is kept as a **legacy alias** so older health checks keep working.

---

## 1. Authentication

| Audience | Endpoints | Mechanism |
| -------- | --------- | --------- |
| Guest | Health, discovery, place details, route comparison | No auth |
| Signed-in user | Saved places, history | `Authorization: Bearer <supabase-access-token>` |

Spring validates the Supabase JWT (issuer, signature via JWKS, expiry) in Phase 6.
The browser obtains the token from Supabase Auth. The backend never accepts a user id
from the request body — it reads the subject from the validated token.

---

## 2. Conventions

- All errors return a JSON body (no HTML error pages).
- Unknown API routes are currently **denied** by the default-deny policy; public
  endpoints are added explicitly.
- Client input is validated with Jakarta Bean Validation; invalid input returns **400**.
- Provider failures return **502** without leaking the provider response.
- Dates use ISO-8601; durations are **seconds**; distances are **metres**.
- Missing data is returned as `null` / `available: false`, never invented.

### Planned error envelope

```json
{
  "timestamp": "2026-12-01T08:00:00Z",
  "status": 400,
  "code": "INVALID_COORDINATES",
  "message": "lat must be between -90 and 90",
  "path": "/api/v1/discovery"
}
```

---

## 3. Implemented endpoint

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

---

## 4. Planned endpoints

### 4.1 Discovery — Phase 7

`POST /api/v1/discovery`

```json
{
  "origin": { "lat": 3.139, "lng": 101.6869 },
  "radiusMeters": 1500,
  "budget": 2,
  "foodTypes": ["mamak", "chinese"],
  "openNow": true,
  "transportModes": ["WALK", "DRIVE", "TRANSIT"]
}
```

Proposed response:

```json
{
  "results": [
    {
      "placeId": "ChIJ...",
      "name": "Example Nasi Kandar",
      "address": "Jalan Example, Kuala Lumpur",
      "location": { "lat": 3.14, "lng": 101.69 },
      "primaryType": "restaurant",
      "rating": 4.5,
      "openNow": true,
      "foodMatchScore": 82.5,
      "accessibility": { "WALK": 64.0, "DRIVE": 88.0, "TRANSIT": null },
      "finalScores": { "WALK": 78.0, "DRIVE": 84.5, "TRANSIT": null },
      "reasons": ["Cuisine match", "8 min walk"]
    }
  ],
  "count": 1
}
```

Rules: no invented prices, ratings or routes; missing values are `null`; a mode with no
route is `null` / `available: false`.

### 4.2 Place details — Phase 7

`GET /api/v1/places/{placeId}` — curated details only (name, address, hours, rating,
coordinates). Raw Google payloads are never returned.

### 4.3 Route comparison — Phase 8

`POST /api/v1/routes/compare`

```json
{
  "origin": { "lat": 3.139, "lng": 101.6869 },
  "destination": { "lat": 3.145, "lng": 101.692 },
  "modes": ["WALK", "DRIVE", "TRANSIT"]
}
```

Proposed response:

```json
{
  "origin": { "lat": 3.139, "lng": 101.6869 },
  "destination": { "lat": 3.145, "lng": 101.692 },
  "modes": [
    { "mode": "WALK", "available": true, "durationSeconds": 480, "distanceMeters": 640 },
    { "mode": "DRIVE", "available": true, "durationSeconds": 300, "distanceMeters": 2100 },
    { "mode": "TRANSIT", "available": false, "durationSeconds": null, "distanceMeters": null }
  ]
}
```

A missing mode is `available: false`, not a 500 and not a fabricated duration.

### 4.4 Saved places — Phase 6 / 10 (auth required)

| Method | Path | Purpose |
| ------ | ---- | ------- |
| `GET` | `/api/v1/saved-places` | List the caller's saved places |
| `POST` | `/api/v1/saved-places` | Save `{ "placeId": "...", "note": "optional" }` |
| `DELETE` | `/api/v1/saved-places/{id}` | Remove one of the caller's saved places |

Ownership is taken from the JWT subject, never from the body. The database enforces
`UNIQUE (user_id, place_id)` and RLS.

### 4.5 Search history — Phase 10 (auth required)

`GET /api/v1/history?limit=20` — the caller's recent searches (max 50).

### 4.6 Status codes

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
| 502 | Google provider failure |
| 500 | Unexpected server error (no details leaked) |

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
