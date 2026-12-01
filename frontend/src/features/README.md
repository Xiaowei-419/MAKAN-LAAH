# Features

Vertical slices live here — one folder per user-facing capability, each owning its
own components, hooks and service calls. Planned:

- `discovery/` — nearby search, filters and results (Phase 6)
- `journey/` — walking / driving / transit comparison (Phase 7)
- `saved/` — saved restaurants and preferences (Phase 8)

Shared, cross-feature UI belongs in `../components/`; shared logic in `../hooks/`
and `../services/`. Do not duplicate API code inside a feature — call `services/`.
