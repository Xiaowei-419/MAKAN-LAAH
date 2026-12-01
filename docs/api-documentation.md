# MAKAN LAAH! — API Documentation

**Base URL (local):** `http://localhost:8080`
**Format:** JSON, UTF-8
**Timestamps:** ISO-8601 UTC (e.g. `2026-12-01T07:57:14.533Z`)

> **Implementation status:** only `GET /api/health` exists today. Endpoints marked
> **Planned** are contracts we are building towards; their shapes may change until the
> phase that implements them is complete. Nothing below is a promise that the endpoint
> works yet.

---

## 1. Authentication

| Audience | Endpoints | Mechanism |
| -------- | --------- | --------- |
| Guest | Health, discovery, place details, route comparison | No auth |
| Signed-in user | Saved places, preferences, search history | `Authorization: Bearer <supabase-access-token>` |

Spring validates the Supabase JWT (issuer, signature via JWKS, expiry) in Phase 8.
The browser obtains the token from Supabase Auth. The backend never accepts a user id
from the request body — it reads the subject from the validated token.

---

## 2. Conventions

- All errors return a JSON body (no HTML error pages).
- Unknown routes are currently **denied** by the security policy (403) while the
  endpoint set is empty; this will become 404 with a JSON error once public endpoints
  are added.
- Client input is validated with Jakarta Bean Validation; invalid input returns **400**.
- Provider failures return **502** without leaking the provider response.
- Dates use ISO-8601; durations are **seconds**; distances are **metres**.

### Planned error envelope

```json
{
  "timestamp": "2026-12-01T08:00:00Z",
  "status": 400,
  "code": "INVALID_COORDINATES",
  "message": "lat must be between -90 and 90",
  "path": "/api/places/nearby"
}
```

---

## 3. Implemented endpoints

### `GET /api/health`

Liveness check used by the frontend status badge and deployment health checks.

**Auth:** none
**Success:** `200 OK`

```bash
curl http://localhost:8080/api/health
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

**CORS:** allowed origins come from `CORS_ALLOWED_ORIGINS` (default
`http://localhost:5173,http://127.0.0.1:5173`).

---

## 4. Planned endpoints

### 4.1 Nearby discovery — Phase 6

`GET /api/places/nearby`

| Query | Type | Required | Rules |
| ----- | ---- | -------- | ----- |
| `lat` | number | yes | −90…90 |
| `lng` | number | yes | −180…180 |
| `radiusMeters` | integer | no | 100…5000, default 1500 |
| `budget` | integer | no | 1…4 (Google price level) |
| `category` | string | no | Whitelisted food category |
| `openNow` | boolean | no | default false |
| `transport` | enum | no | `WALK`, `DRIVE`, `TRANSIT` (affects scoring) |

Proposed response:

```json
{
  "results": [
    {
      "placeId": "ChIJ...",
      "name": "Nasi Kandar Example",
      "category": "Indian",
      "rating": 4.5,
      "reviewCount": 120,
      "priceLevel": 2,
      "distanceMeters": 640,
      "openNow": true,
      "score": 0.82,
      "reasons": ["RM 10–20 fits your budget", "8 min walk"]
    }
  ],
  "count": 1
}
```

### 4.2 Place details — Phase 6

`GET /api/places/{placeId}` — curated details only (name, address, hours, photos,
price level). Raw Google payloads are never returned.

### 4.3 Journey comparison — Phase 7

`GET /api/routes/compare`

| Query | Type | Required |
| ----- | ---- | -------- |
| `originLat`, `originLng` | number | yes |
| `destLat`, `destLng` | number | yes |

Proposed response:

```json
{
  "modes": [
    { "mode": "WALK", "available": true, "durationSeconds": 480, "distanceMeters": 640, "summary": "8 min walk" },
    { "mode": "DRIVE", "available": true, "durationSeconds": 300, "distanceMeters": 2100, "summary": "5 min drive" },
    { "mode": "TRANSIT", "available": false, "summary": "No transit route found" }
  ]
}
```

A missing mode is `available: false`, not a 500.

### 4.4 Saved places — Phase 8 (auth required)

| Method | Path | Purpose |
| ------ | ---- | ------- |
| `GET` | `/api/saved` | List the caller's saved places |
| `POST` | `/api/saved` | Save `{ "placeId": "...", "snapshot": { ... } }` |
| `DELETE` | `/api/saved/{placeId}` | Remove a saved place |

Ownership is taken from the JWT subject, never from the body.

### 4.5 Preferences and history — Phase 8 (auth required)

| Method | Path | Purpose |
| ------ | ---- | ------- |
| `GET` | `/api/preferences` | Read budget band, default transport, diet preferences |
| `PUT` | `/api/preferences` | Replace preferences |
| `GET` | `/api/history?limit=20` | Recent searches (max 50) |

### 4.6 Status codes

| Code | Meaning |
| ---- | ------- |
| 200 | Success |
| 201 | Created (save) |
| 400 | Validation failure |
| 401 | Missing/invalid bearer token |
| 403 | Authenticated but not allowed |
| 404 | Unknown resource |
| 429 | Rate limited (planned) |
| 502 | Google provider failure |
| 500 | Unexpected server error (no details leaked) |

---

## 5. Versioning

- Paths are unversioned under `/api` while the MVP is private.
- Changes are additive where possible.
- Breaking changes require an ADR and a coordinated frontend update.

---

## 6. Manual checks

```bash
# Health
curl -i http://localhost:8080/api/health

# CORS preflight
curl -i -X OPTIONS http://localhost:8080/api/health \
  -H "Origin: http://localhost:5173" \
  -H "Access-Control-Request-Method: GET"
```

Automated backend tests run with:

```bash
cd backend
./mvnw test
```
