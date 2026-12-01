# MAKAN LAAH 🍜

> _"Makan lah!"_ — let's eat.

**IlmuCode Hackathon project** · Status: **Phase 0 — repository foundation** ✅

---

## What we're building

**MAKAN LAAH** is a web app that helps people decide **what to eat and where to eat it** — quickly, with less decision fatigue.

> 🚧 **Draft vision.** The final problem statement, target users, feature scope and success metrics will be locked in **Phase 1** before we write feature code. See [`docs/roadmap.md`](docs/roadmap.md).

---

## Tech stack

**Not chosen yet.** The stack will be decided in Phase 1 and recorded as an architecture decision. This repository currently contains only project scaffolding.

---

## Repository structure

```
.
├── docs/                # Planning, architecture notes and decisions
│   └── roadmap.md       # Staged build plan for the whole project
├── .env.example         # Template for environment variables (safe to commit)
├── .editorconfig        # Shared editor formatting rules
├── .gitattributes       # Line-ending / binary file rules
├── .gitignore           # Files Git must never track
└── README.md
```

---

## Getting started

```bash
# 1. Clone the repository
git clone https://github.com/Xiaowei-419/MAKAN-LAAH.git
cd MAKAN-LAAH

# 2. Create your local environment file (never commit it)
cp .env.example .env.local
# ...then fill in your own values

# 3. Install dependencies / run the app
# (commands will be added in Phase 2 once the stack is set up)
```

### Requirements

- **Node.js** 20+ (we are using v26 locally)
- **Git**
- A code editor (VS Code recommended)

---

## Environment variables

All secrets live in `.env.local` (ignored by Git). Only `.env.example` — with **placeholder values** — is committed.

| Variable              | Purpose                              | Example                        |
| --------------------- | ------------------------------------ | ------------------------------ |
| `NEXT_PUBLIC_APP_URL` | Public base URL of the app           | `http://localhost:3000`        |
| `DATABASE_URL`        | Database connection string           | `postgresql://user:pass@…`     |
| `AUTH_SECRET`         | Signing secret for auth sessions     | `openssl rand -base64 32`      |

> These names are placeholders until Phase 1 confirms the stack.

**Never commit:** API keys, database passwords, access tokens, `.env.local`, or any real credentials.

---

## How we work

| Rule              | Convention                                                        |
| ----------------- | ----------------------------------------------------------------- |
| Main branch       | `main` — always in a working state                                |
| Feature branches  | `feat/short-description`, `fix/short-description`                 |
| Commit messages   | [Conventional Commits](https://www.conventionalcommits.org/)      |
| Secrets           | Only `.env.example` is committed, never real values               |
| Definition of done| Feature works locally, is tested, and the app still runs          |

Example commit messages:

```
feat: add restaurant search endpoint
fix: correct price filter off-by-one
docs: update setup instructions
chore: initialize project foundation
```

---

## Roadmap

See [`docs/roadmap.md`](docs/roadmap.md) for the staged plan.

---

## Team

| Name | Role |
| ---- | ---- |
| _TBD_ | _TBD_ |

---

_Private repository during development. All rights reserved._
