# History of v1 — Plan

Project plan for `history-of-v1` (SvelteKit).  
Reference only: `../history-of` and `../World History Timeline.html` (style guide).  
Rules: follow Hashira (`hashira` base + `hashira-svelte`).

## Product direction

A public history timeline website with a local-only admin workflow for managing data.

---

## Confirmed decisions

- **Time domain:** supports both historical dates and modern date-times.
- **Date storage format:** ISO datetime string (`YYYY-MM-DDTHH:mm:ss` / ISO-compatible). Internal calculations use timestamps/ms.
- **Display/input format:** `DD-MM-YYYY HH:mm:ss` (24h). Precision may vary (year/date/date-time/seconds) depending on event.
- **Data source (single source of truth):** JSON file in repo (public data).
- **JSON location:** `src/lib/features/events/data/timeline.json`
- **JSON shape:** one file
  ```json
  {
    "pointEvents": [],
    "eras": []
  }
  ```
- **Details UI:** yes (selected point/era details panel, style inspired by `World History Timeline.html`).
- **Color direction:** Radix Colors (`@radix-ui/colors`) mapped to the warm style-guide look (paper/ink/red accent), with light/dark CSS variable tokens.
- **UI components:** `bits-ui` (headless) when needed.
- **Icons:** `@iconify/svelte`.
- **Date/time library:** `luxon`.
- **Pan/zoom:** `d3-zoom` + `d3-scale` (+ `d3-selection` as needed) for robust drag/wheel/pinch transforms.
- **Styling:** component-based SCSS/CSS only (no Tailwind/utility classes).
- **Performance:** essential. Keep rendering/interaction fast. If data grows, use windowing/virtualization and lazy loading (render only visible time range/items). Data is not expected to get too big.
- **Packages:** allowed after confirmation (above confirmed).

## Stage 1 — Timeline viewer (MVP)

### Goals
- Horizontal history timeline stretching the full page.
- Drag to pan horizontally.
- Mouse wheel zoom + pinch zoom (zoom in/out around cursor/touch point).
- Point events (single date/time).
- Era events (span from start to end).
- Details UI for selected event/era.

### Stage 1 scope
1. **Data model + parsing/formatting**
   - Types for `PointEvent` and `EraEvent`.
   - Parse/format helpers for `DD-MM-YYYY HH:mm:ss` <-> ISO/timestamp (Luxon).
   - Validation (required fields, start < end for eras, valid date/time).
   - Read from `timeline.json` (single source of truth).
2. **Timeline rendering (canvas)**
   - Full-page horizontal timeline.
   - Time axis/ticks that adapt to zoom level (years -> months -> days -> hours -> minutes -> seconds).
   - Era bars (lane-packed to avoid overlap).
   - Point markers + labels (weight/zoom-aware visibility).
3. **Interaction**
   - Drag/pan.
   - Mouse wheel zoom.
   - Pinch zoom (touch).
   - Zoom in/out/fit controls.
   - Select point/era -> details panel.
   - Performance-aware: render only visible range/items when needed (windowing/virtualization/lazy loading).
4. **Styling**
   - Use `World History Timeline.html` as basic style guide (colors, type feel, cards/controls).

### Suggested structure (Hashira)
```text
src/lib/features/
  timeline/      # canvas render, scale/ticks, pan/zoom, hit-testing
  events/        # types, data, parse/format, validation
  admin/         # local-only admin UI/save flow
  common/        # shared UI/utils/config (only if truly cross-feature)
src/routes/
  +page.svelte   # compose timeline UI
  admin/+page.svelte (local admin)
```

---

## Stage 2 — Local admin panel (early, minimal)

### Goal
Small local-only admin panel used early to create/edit timeline data. Output is written directly to JSON file in repo (public source of truth).

### Confirmed approach
- **No localStorage as source of truth**.
- **No export/download required**.
- Admin route: `/admin` (local workflow).
- Admin UI (minimal): list + create/edit/delete point events and eras.
- Save writes directly to `src/lib/features/events/data/timeline.json` on disk.
- Write mechanism: local server/dev endpoint (SvelteKit server route/action or equivalent local server) while running locally (`pnpm dev`). Public static build does not provide write capability.
- Admin is local-only; production deployment should not expose a working write flow.

### Open implementation note
- Use the simplest local write mechanism that fits SvelteKit workflow (dev-only server endpoint preferred).

---

## Stage 3 — Online admin + API (free)

### Goal
Admin is online (you have access); public site fetches data via API. Must be free of cost.

### Direction
- Keep a clean data-source interface from Stage 1/2 so UI can switch from local JSON to API.
- Prefer free options:
  1. **GitHub-based data/API flow** (most free/no DB; JSON in repo + controlled update flow)
  2. **Supabase free tier** (real auth + DB + REST API; easiest admin CRUD)
  3. **Cloudflare Workers + D1/KV free tier** (flexible, more setup)

### Stage 3 decision (later)
- Pick provider based on auth needs, editing UX, and free-tier limits.

---

## Delivery order

- [ ] Stage 1A: event types + date parse/format/validation + sample `timeline.json`
- [ ] Stage 1B: canvas timeline render (axis, eras, points)
- [ ] Stage 2 (minimal, early): local `/admin` to CRUD + save directly to `timeline.json`
- [ ] Stage 1C: drag/pan + wheel/pinch zoom + controls
- [ ] Stage 1D: selection/details panel + style polish
- [ ] Stage 2b: admin polish (only if needed)
- [ ] Stage 3: online admin + API data source (free)
