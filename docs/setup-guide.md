# MAKAN LAAH! — Setup Guide

Get the app running locally in two terminals. No database or Google keys are needed yet —
Phase 2–4 only require the health endpoint.

> Architecture: [`architecture.md`](architecture.md) · API: [`api-documentation.md`](api-documentation.md) · Roadmap: [`roadmap.md`](roadmap.md)

---

## 1. Prerequisites

| Tool | Version | Check |
| ---- | ------- | ----- |
| Git | any recent | `git --version` |
| Node.js | 20+ (tested on 26) | `node --version` |
| npm | 10+ | `npm --version` |
| Java JDK | **21 LTS** | `java -version` |
| Maven | not required (wrapper included) | — |

If `java -version` shows 17 or 19, install JDK 21 (e.g. Eclipse Temurin) and set
`JAVA_HOME` before running the backend.

Windows (winget):

```powershell
winget install EclipseAdoptium.Temurin.21.JDK
```

Then open a **new** terminal.

---

## 2. Clone

```bash
git clone https://github.com/Xiaowei-419/MAKAN-LAAH.git
cd MAKAN-LAAH
```

---

## 3. Backend (Spring Boot)

```powershell
cd backend

# Windows
.\mvnw.cmd spring-boot:run

# macOS / Linux
./mvnw spring-boot:run
```

- Runs on **http://localhost:8080**
- No `.env` needed yet (Phase 5 adds the database)
- Maven dependencies download on first run (a few minutes)

### Verify

```bash
curl http://localhost:8080/api/health
```

Expected:

```json
{"status":"ok","service":"makan-laah-api","version":"0.0.1-SNAPSHOT","timestamp":"..."}
```

### Test

```bash
cd backend
./mvnw test
```

Expected: `Tests run: 2, Failures: 0, Errors: 0`.

---

## 4. Frontend (React + Vite)

```powershell
cd frontend
npm install
npm run dev
```

- Runs on **http://localhost:5173**
- The home page shows **“API connected”** when the backend is running

### Production build and lint

```bash
npm run lint
npm run build      # output in frontend/dist
```

---

## 5. Environment variables

Copy the templates; real files are git-ignored.

| App | Template | Local file |
| --- | -------- | ---------- |
| Frontend | `frontend/.env.example` | `frontend/.env.local` |
| Backend | `backend/.env.example` | `backend/.env` |

| Variable | App | Needed now? | Purpose |
| -------- | --- | ----------- | ------- |
| `VITE_API_BASE_URL` | frontend | optional | Spring base URL (defaults to `http://localhost:8080`) |
| `VITE_SUPABASE_URL` | frontend | Phase 8 | Supabase project URL |
| `VITE_SUPABASE_ANON_KEY` | frontend | Phase 8 | Public anon key (safe in browser) |
| `SPRING_DATASOURCE_*` | backend | Phase 5 | Supabase Postgres connection |
| `SUPABASE_JWT_ISSUER` / `SUPABASE_JWKS_URI` | backend | Phase 8 | JWT validation |
| `GOOGLE_PLACES_API_KEY` | backend | Phase 6 | Places API (New) — **server only** |
| `GOOGLE_ROUTES_API_KEY` | backend | Phase 7 | Routes API — **server only** |
| `CORS_ALLOWED_ORIGINS` | backend | optional | Browser origins allowed to call the API |

**Never** commit `.env`, `.env.local`, API keys, database passwords or JWTs.
Verify with:

```bash
git check-ignore -v backend/.env
```

---

## 6. Day-to-day commands

| Task | Command |
| ---- | ------- |
| Backend run | `cd backend && ./mvnw spring-boot:run` |
| Backend tests | `cd backend && ./mvnw test` |
| Backend package | `cd backend && ./mvnw -DskipTests package` |
| Frontend dev | `cd frontend && npm run dev` |
| Frontend lint | `cd frontend && npm run lint` |
| Frontend build | `cd frontend && npm run build` |

---

## 7. Troubleshooting

| Symptom | Cause | Fix |
| ------- | ----- | --- |
| `UnsupportedClassVersionError` / Java 19 used | Terminal picked up old JDK | Set `JAVA_HOME` to JDK 21 and restart the terminal/IDE |
| Health badge says “API offline” | Backend not running | Start `./mvnw spring-boot:run`; click Retry |
| Browser CORS error | Origin not in allow-list | Add it to `CORS_ALLOWED_ORIGINS` and restart backend |
| Port 8080 already in use | Old backend still running | Stop it, or set `SERVER_PORT` |
| Port 5173 already in use | Old Vite server | Stop it, or run `npm run dev -- --port 5174` (add that origin to CORS) |
| Maven download slow | First run caches dependencies | Wait; later runs are fast |
| OneDrive file locks / slow builds | Repo inside OneDrive | Exclude this folder from OneDrive sync |

---

## 8. What to do next

Phase 5 needs a Supabase project. Follow [`supabase-setup.md`](supabase-setup.md), put the
connection values in `backend/.env`, then continue with the roadmap.
