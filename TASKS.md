# Tasks

See [PLAN.md](./PLAN.md) for full roadmap.

## Current

- [ ] (none)

## Next (Stage 4 - Timeline readability)

- [ ] Bottom status bar: keep dynamic range/selection on left, stable counts/controls info on right; remove "History of" title from bottom (prevents layout shift)
- [ ] Stack event labels into collision-free lanes (greedy row packing like docs/references/World History Timeline.html) for horizontal + vertical modes
- [ ] Event label priority by zoom level (show important events when zoomed out, reveal more when zoomed in)
- [ ] Subtle timeline background guide lines/grid for readability

## Stage 5 - Visual & comfort

- [ ] Dark theme (system/light/dark) in Settings, saved in localStorage (UI + canvas colors)
- [ ] Theme presets (sepia/dark/high-contrast)
- [ ] Era/group colors (color in data/admin + legend on timeline)
- [ ] Reading comfort options (reduced motion, optional font/spacing tweaks)

## Stage 6 - Interaction

- [ ] Search jump/highlight (next/previous match, dim non-matches, auto-pan to result)
- [ ] Jump to year/date control
- [ ] Focus era mode (zoom/filter to selected era range)
- [ ] Keyboard navigation across events (arrows, Enter open details, Esc close)
- [ ] Minimap/overview bar (full range + current viewport)

## Stage 7 - Storytelling & data

- [ ] Rich event/era details (markdown notes, images, source links)
- [ ] Categories/tags with colors + filters
- [ ] Era groups/layers with visibility toggles
- [ ] Story paths (curated sequences through events)

## Stage 8 - Personal workflow & sharing

- [ ] Shareable view links (selected item + range/filters), read-only
- [ ] Autosave draft + unsaved-changes warning
- [ ] Import/export/backup JSON
- [ ] Undo/redo in admin
- [ ] Bulk admin actions (multi-select delete/tag)

## Stage 9 - Quality

- [ ] Schema versioning/migrations for timeline.json
- [ ] Validation UX improvements (inline errors, duplicate IDs, bad ranges)
- [ ] Playwright smoke tests (timeline load/zoom/select, admin save)
- [ ] Performance pass for large datasets (label culling/smoother redraw)

## Completed

- [x] Scaffold SvelteKit project (v1)
- [x] Connect project to Hashira rules
- [x] Add project plan (PLAN.md)
- [x] Stage 1A: event types + date parse/format/validation + sample timeline.json
- [x] Stage 1B: canvas timeline render (axis, eras, points)
- [x] Stage 2 (minimal, early): local /admin to CRUD + save directly to timeline.json
- [x] Stage 1C: drag/pan + wheel/pinch zoom + controls
- [x] Stage 1D: selection/details panel + style polish
- [x] Stage 2b: admin/UI polish (structured ancient-date editor, UUID ids, Raleway font, scroll/zoom fixes, stories/mocks)
- [x] Stage 3: online admin + API data source (free) - picked GitHub Contents API (JSON-in-repo) + configurable remote read URL; added source config, runtime data loading, and GitHub PAT save flow in admin
- [x] Stage 3 follow-up: deployed to GitHub Pages (workflow + base path + static build verified live)
- [x] Admin kept local-only in production build
- [x] Admin panel redesign: tabs (events/eras), searchable virtualized table, create/edit dialog, delete, createdAt/updatedAt + sorting
- [x] Switched data source to separate public data repo (siddacool/history-of-data)
- [x] Decision: keep local /admin as the admin workflow for now; no separate hosted admin panel until further notice

