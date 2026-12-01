# MAKAN LAAH! — Project Brief

> Source of truth for **what** we are building. Technical decisions live in
> [`decisions/`](decisions/). The staged build plan lives in [`roadmap.md`](roadmap.md).

## 1. One-liner

**Find food. Compare journeys. Choose your makan.**

A Malaysia-focused, mobile-first food discovery app that combines nearby restaurant
discovery with **transport comparison** (walking, car, public transport).

## 2. The question we answer

> "What can I actually eat near me, within my budget, and how convenient is it to
> get there using my preferred transport?"

## 3. Problem

Deciding where to eat is slow because the information is split across apps:

- one app shows nearby restaurants,
- another shows the menu / price level,
- a maps app shows the route — but only for one transport mode,
- and none of them answer "is this worth the trip **for me**, right now?"

Students and budget-conscious users especially need **cheap + reachable** options,
not just "highly rated".

## 4. Target users

| Segment            | Need                                                       |
| ------------------ | ---------------------------------------------------------- |
| University students| Cheap food within walking / transit distance               |
| Working adults     | Quick lunch options near the office                        |
| Local residents    | Familiar nearby spots + new places                         |
| Tourists           | Understandable, real local food options                    |
| Budget diners      | Price-aware filtering + transparent travel cost/convenience|

## 5. Differentiator

A **journey comparison layer** on top of discovery:

- Compare the **same restaurant** by **walking vs. driving vs. public transport**.
- Surface **understandable recommendations** combining food preference + budget +
  journey convenience.
- Malaysia-first defaults (local food vocabulary, MYR price levels, local transit).

## 6. MVP scope

### Must have

1. **Nearby discovery** — real restaurants/food stalls from Google Places Nearby Search,
   using the user's location (or a chosen area).
2. **Filters** — food preference/category, budget/price level, (optionally) open-now.
3. **Results list** — name, category, rating, price level, distance.
4. **Restaurant detail** — photos/attributes from Places; links to Google Maps.
5. **Journey comparison** — for a selected place, show walking, driving and public
   transport options from Google Routes API (time, distance, key steps).
6. **Recommendation signal** — a simple, explainable score (e.g. budget fit + travel
   time + rating). No black-box ML required.
7. **Guest access** — discovery works without signing in.

### Should have (only after the above works)

8. **Saved restaurants** (requires sign-in).
9. **User preferences** (default transport mode, budget band, dietary preference).
10. **Search history**.

### Out of scope for the MVP

- Real payments or food ordering/delivery.
- In-app reviews/ratings written by users.
- Native mobile apps (responsive web only).
- Multi-country support.
- Real-time transit disruption alerts.

## 7. Functional rules

- **Guest-first:** browse, search and compare without an account. Sign-in is only
  required for persistence features.
- **Server-side API calls:** Google Places/Routes requests are made by the Spring
  backend; keys never reach the browser.
- **Graceful degradation:** if transit data is unavailable for a route, show a clear
  message instead of failing the whole page.
- **Explainable recommendations:** show *why* a place is recommended (e.g. "RM 10–20 ·
  8 min walk · 4.5★").
- **Location privacy:** do not persist raw coordinates beyond what a feature needs;
  treat search history as user-owned data.

## 8. Non-functional requirements

- Mobile-first responsive UI (Bootstrap 5 breakpoints).
- API responses under ~1s for cached/DB reads; external calls have timeouts.
- Loading, empty and error states for every data view.
- Accessible basics: semantic HTML, labels, keyboard navigation, contrast.
- No secrets in the repository or in frontend bundles.
- Backend validates all client input (Spring Boot Validation).

## 9. Data we persist (Supabase PostgreSQL)

| Entity              | Purpose                                        |
| ------------------- | ---------------------------------------------- |
| `profiles`          | One row per Supabase auth user (display name)  |
| `saved_restaurants` | User ↔ Google Place ID, with snapshot metadata |
| `user_preferences`  | Budget band, default transport, diet prefs     |
| `search_history`    | Recent queries/filters per user                |

Managed by **Flyway** migrations; JPA entities mirror the schema. Google place data is
cached only where useful (respecting Google's caching/attribution terms).

## 10. External dependencies

| Service                | Purpose                          | Risk / mitigation                              |
| ---------------------- | -------------------------------- | ---------------------------------------------- |
| Google Places API (New)| Nearby search + details          | Billing/quota → cache, debounce, server proxy  |
| Google Routes API      | Walk / drive / transit routes    | Transit coverage gaps → graceful fallback      |
| Supabase               | Postgres + Auth                  | Free-tier limits → small queries, indexes      |
| Render                 | Java backend hosting             | Cold starts → keep-alive or acceptable for demo|
| Vercel                 | Frontend hosting                 | Env vars must be set in project settings       |

## 11. Success criteria (demo)

1. A judge opens the app on a phone-sized screen and shares/locates an area.
2. Restaurants appear with price and distance.
3. Filtering by budget changes the list.
4. Opening a restaurant shows **walking, driving and transit** comparisons side by side.
5. The recommendation explains itself in one sentence.
6. (Stretch) Signed-in user saves a restaurant and sees it after reload.

## 12. Open questions

- [ ] Auth UX details: which Supabase sign-in methods (email OTP vs. Google)?
- [ ] Default location when geolocation is denied (campus? city picker?).
- [ ] Which price bands map to Google `priceLevel` values.
- [ ] Cache duration allowed for Places data.
