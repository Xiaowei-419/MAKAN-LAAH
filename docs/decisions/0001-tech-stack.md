# ADR 0001 — Technology stack

- **Status:** Accepted
- **Date:** 2026-12-01
- **Deciders:** MAKAN LAAH team

## Context

We are building a Malaysia-focused food discovery app with a transport-comparison
layer for a hackathon MVP. The team is beginner-level, so we prioritise:

- one well-documented stack with plenty of learning resources,
- type safety on the frontend,
- a mature backend with first-class PostgreSQL, JWT and validation support,
- free-tier deployment that does not require DevOps work.

The stack below was **fixed by the team**; this ADR records it and the version choice.

## Decision

### Frontend

- **React + TypeScript + Vite**
- **Bootstrap 5** for responsive, mobile-first UI
- **React Router** for routing

### Backend

- **Java 21 (LTS)**
- **Spring Boot 4.2.x** (pin the latest 4.2 patch at scaffold time)
- **Maven**
- Spring Web, Spring Boot Validation, Spring Data JPA, Spring Security,
  OAuth2 Resource Server (JWT), PostgreSQL JDBC driver, Flyway

### Data & auth

- **Supabase PostgreSQL** (hosted Postgres) + **Supabase Auth** (JWT issuer)
- Flyway owns schema changes; JPA maps entities

### External APIs

- **Google Places API (New)** — Nearby Search, Place Details
- **Google Routes API** — walking, driving, public transport

### Hosting

- Frontend → **Vercel**
- Backend → **Render** (Java-capable)
- Database → **Supabase**

## Why these versions

| Choice              | Reason |
| ------------------- | ------ |
| Java 21 LTS         | Widest hosting support (Render), long support window, stable for beginners |
| Spring Boot **4.2.x** | Current stable line (4.2.0 released 19 Nov 2026). Spring Boot **3.5** reached OSS EOL on 30 Jun 2026; **4.0** OSS support ends 31 Dec 2026. Pinning either would be an immediate maintenance liability. Spring Boot 4.2 requires Java 17+ and is compatible with Java 21. |
| Maven               | Default for Spring Initializr; simplest for the team |
| Supabase            | Managed Postgres + Auth in one dashboard; free tier suits a hackathon |
| Flyway              | Versioned, reviewable schema changes from day one |
| Vite                | Fast dev server, minimal config, excellent React + TS support |
| Bootstrap 5         | Responsive grid and components without a design-system build-out |

## Consequences

**Positive**

- Clear separation: React SPA ↔ REST API ↔ Postgres.
- Server-side external API calls keep Google keys private.
- Flyway migrations prevent "who changed the schema?" problems.
- Free-tier-only deployment path.

**Negative / trade-offs**

- Two deployables (Vercel + Render) and two `.env` files.
- Spring Boot 4 / Spring Security 7 material is newer than most tutorials; we will
  verify APIs against official docs rather than copy older Spring Boot 3 snippets.
- Render free instances cold-start; acceptable for a demo, worth a keep-alive if needed.
- Supabase free tier has storage/row limits; keep queries indexed and payloads small.

## Alternatives considered

- **Next.js full-stack** — fewer moving parts, but the team fixed React/Vite + Spring Boot.
- **Spring Boot 3.5** — rejected: OSS support ended June 2026.
- **Spring Boot 4.0** — rejected: OSS support ends 31 Dec 2026.
- **MySQL** — rejected: team fixed Supabase (PostgreSQL).

## Review trigger

Revisit if: hosting cannot run Java 21, Google API quotas cannot support the demo, or
the team finds a blocking incompatibility in Spring Boot 4.2 during Phase 2.
