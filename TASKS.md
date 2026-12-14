# Tasks

See [PLAN.md](./PLAN.md) for full roadmap.

## Current

- [ ] (none)

## Next

- [ ] Real content: add your actual timeline events/eras (via local `/admin` → saves to data repo `history-of-data`)

## Completed

- [x] Scaffold SvelteKit project (v1)
- [x] Connect project to Hashira rules
- [x] Add project plan (`PLAN.md`)
- [x] Stage 1A: event types + date parse/format/validation + sample `timeline.json`
- [x] Stage 1B: canvas timeline render (axis, eras, points)
- [x] Stage 2 (minimal, early): local `/admin` to CRUD + save directly to `timeline.json`
- [x] Stage 1C: drag/pan + wheel/pinch zoom + controls
- [x] Stage 1D: selection/details panel + style polish
- [x] Stage 2b: admin/UI polish (structured ancient-date editor, UUID ids, Raleway font, scroll/zoom fixes, stories/mocks)
- [x] Stage 3: online admin + API data source (free) - picked GitHub Contents API (JSON-in-repo) + configurable remote read URL; added source config, runtime data loading, and GitHub PAT save flow in admin
- [x] Stage 3 follow-up: deployed to GitHub Pages (workflow + base path + static build verified live)
- [x] Admin kept local-only in production build
- [x] Admin panel redesign: tabs (events/eras), searchable virtualized table, create/edit dialog, delete, createdAt/updatedAt + sorting
- [x] Switched data source to separate public data repo (`siddacool/history-of-data`)
- [x] Decision: keep local `/admin` as the admin workflow for now; no separate hosted admin panel until further notice
