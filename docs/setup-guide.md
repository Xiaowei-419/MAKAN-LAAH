# MAKAN LAAH! — Setup Guide

Get the app running locally in two terminals. The default profile needs **no database or
Google keys** — the health endpoint and the frontend work on their own. A Supabase
project is only needed for the database foundation and the phases that follow.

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
- The default profile boots with **no database** (DataSource auto-configuration is
  excluded) — no `.env` required
- Maven dependencies download on first run (a few minutes)
- The health endpoint works without any credentials

### Verify

```bash
curl http://localhost:8080/api/v1/health
# legacy alias, kept for old deployment checks:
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

### Database profiles (Supabase)

The schema is prepared but not applied until you have a Supabase project
(see [`supabase-setup.md`](supabase-setup.md)). Flyway is never enabled by default.

```powershell
# Apply migrations with the owner role (one-off)
.\mvnw.cmd spring-boot:run -Dspring-boot.run.profiles=supabase-migrate

# Run the API with the restricted runtime role
.\mvnw.cmd spring-boot:run -Dspring-boot.run.profiles=supabase
```

`backend/.env` is imported automatically when the backend runs from `backend/`.
Do not put `SPRING_PROFILES_ACTIVE` in that file.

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
| `VITE_SUPABASE_URL` | frontend | auth | Supabase project URL (public) |
| `VITE_SUPABASE_ANON_KEY` | frontend | auth | Public anon key (safe in browser) |
| `SUPABASE_DB_URL` | backend | Phase 6 | Runtime JDBC URL (restricted role) |
| `SUPABASE_DB_USERNAME` | backend | Phase 6 | Runtime restricted role (`makanlaah_app`) |
| `SUPABASE_DB_PASSWORD` | backend | Phase 6 | Runtime role password |
| `SUPABASE_MIGRATION_DB_URL` | backend | migrations | Owner JDBC URL — **never used at runtime** |
| `SUPABASE_MIGRATION_DB_USERNAME` | backend | migrations | Owner username |
| `SUPABASE_MIGRATION_DB_PASSWORD` | backend | migrations | Owner password |
| `SUPABASE_JWT_ISSUER_URI` | backend | Phase 6 | Supabase Auth issuer for JWT validation |
| `GOOGLE_MAPS_API_KEY` | backend | Phase 7–8 | Places + Routes — **server only** |
| `CORS_ALLOWED_ORIGINS` | backend | optional | Browser origins allowed to call the API |

Only `VITE_*` values are public. Everything else stays on the backend.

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
| Backend run + DB | `cd backend && ./mvnw spring-boot:run -Dspring-boot.run.profiles=supabase` |
| Apply migrations | `cd backend && ./mvnw spring-boot:run -Dspring-boot.run.profiles=supabase-migrate` |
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

The Supabase schema and restricted-role script are ready. Create a project and follow
[`supabase-setup.md`](supabase-setup.md), then continue with Phase 6 (JWT validation and
user-owned database operations).
