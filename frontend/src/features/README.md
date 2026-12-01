# Features

Vertical slices live here — one folder per user-facing capability, each owning its
own context/hooks and service calls.

- `auth/` — Supabase session context + provider. Personal routes use
  `components/RequireAuth.tsx`; discovery stays guest-first.

Discovery, journey and saved currently live as shared components, hooks and
services (`components/RestaurantCard.tsx`, `hooks/useNearbySearch.ts`,
`services/savedService.ts`) because they are reused across pages. Promote one into
its own folder here once it grows feature-local UI.

Shared, cross-feature UI belongs in `../components/`; shared logic in `../hooks/`
and `../services/`. Do not duplicate API code inside a feature — call `services/`.
