# MAKAN LAAH — Roadmap

**Guiding principle:** ship a small, working slice end-to-end first, then add features.
Every phase must end with: a working app, tests passing, and a meaningful commit.

---

## Phase 0 — Repository foundation ✅

- [x] Connect GitHub account
- [x] Create private repository `MAKAN-LAAH`
- [x] Add `.gitignore`, `.env.example`, `.editorconfig`, `.gitattributes`
- [x] Write `README.md`
- [x] Initial commit and push

---

## Phase 1 — Product definition & architecture ⬅️ next

- [ ] Confirm the problem we solve and who it is for
- [ ] Write the demo story (what judges see in 3 minutes)
- [ ] Final feature list: **MVP** vs. *stretch*
- [ ] Choose stack, database, auth and hosting
- [ ] User flows + low-fidelity wireframes
- [ ] Record the stack decision in `docs/decisions/`

**Exit criteria:** one-page brief, agreed stack, wireframes, no code written yet.

---

## Phase 2 — App skeleton & design system

- [ ] Scaffold the app and confirm it runs locally
- [ ] Set up linting, formatting and type checking
- [ ] Base layout, navigation and colour/typography tokens
- [ ] A "Hello MAKAN LAAH" page deployed to a preview URL

**Exit criteria:** app runs and deploys; CI (if any) is green.

---

## Phase 3 — Data model & seed data

- [ ] Design schema (users, restaurants/dishes, reviews, etc. — TBD)
- [ ] Set up the database (local + hosted)
- [ ] Seed realistic demo data
- [ ] Verify data reads end-to-end on one page

**Exit criteria:** seeded data is visible in the UI.

---

## Phase 4 — Core feature 1 (end-to-end)

- [ ] Implement the single most important user journey
- [ ] Loading, empty and error states
- [ ] Manual test checklist

**Exit criteria:** a user can complete the core journey without help.

---

## Phase 5 — Core feature 2 + authentication

- [ ] Second priority feature
- [ ] Sign up / sign in (if in scope)
- [ ] Protected routes and permissions

**Exit criteria:** all MVP features exist; auth works if required.

---

## Phase 6 — Polish, testing, deploy and demo

- [ ] Automated tests for critical paths
- [ ] Accessibility and mobile responsiveness pass
- [ ] Production deployment with real environment variables
- [ ] Demo script, backup screenshots/video, README updated

**Exit criteria:** the app is publicly reachable and the demo has been rehearsed.
