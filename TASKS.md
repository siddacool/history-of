# Tasks

See [PLAN.md](./PLAN.md) for full roadmap.

## How to work (for any OpenCode session)

- Read `AGENTS.md` first. Follow Hashira rules (`hashira` + `hashira-svelte` skills).
- Use `#lib/` imports (never `$lib/`). Svelte 5 + SvelteKit + TypeScript.
- For any `.svelte`/`.svelte.ts`/`.svelte.js` change, use Svelte MCP tools (`svelte-autofixer`) and follow `svelte-core-bestpractices` / `svelte-code-writer` guidance.
- Before UI component work, check `/component-docs` (Storybook components) and follow `/write-stories` when adding/changing components.
- After a user-visible UI change, mention the `/ui-review` skill.
- When a task is completed: mark it done here, add a `.changeset/*.md` entry, then commit (include `H:7` in commit body as project convention used in recent commits).
- Do not add SEO/discoverability features. This is a personal timeline; sharing links are for friends (read-only), not search indexing.

## Key files / context

- Timeline canvas/render/interaction: `src/lib/timeline/components/Timeline/Timeline.svelte`
- Timeline scale/ticks helpers: `src/lib/timeline/utils/scale/scale.ts`
- Timeline page: `src/routes/+page.svelte`
- Admin UI: `src/lib/admin/components/AdminPanel/AdminPanel.svelte`
- Admin routes: `src/routes/admin/+page.ts`, `src/routes/admin/events/+page.svelte`, `src/routes/admin/eras/+page.svelte`
- Data model: `src/lib/events/types/timeline-event.ts` (`PointEvent`, `EraEvent`, `TimelineData`)
- Data load/save API: `src/lib/events/api/timeline-api.ts`
- Data source config/env: `src/lib/events/config/timeline-source.ts` (GitHub/public JSON source; local `.env` is gitignored)
- Local fallback data: `src/lib/events/data/timeline.json`
- Global settings/toasts: `src/lib/ui/toast/toast.svelte.ts`, `src/lib/ui/components/ToastHost/ToastHost.svelte`
- Reference for label-lane packing: `docs/references/World History Timeline.html` (untracked local reference; use the stacking idea, not the code style)

## Locked decisions

- **Personal project / no SEO**: do not add SEO/discoverability/indexing features (no sitemap/OG indexing work beyond existing noindex). Shareable links are allowed for friends, but they are read-only view-state links only.
- **Hosting/admin**: production is static GitHub Pages. Admin is a local workflow (not a public hosted admin product).
- **Data source**: timeline data lives in separate public GitHub data repo (`siddacool/history-of-data`, `timeline.json` on `main`). Admin saves via GitHub Contents API using a PAT stored in browser localStorage on the admin device.
- **Timeline UX**: one timeline mode, auto orientation (desktop horizontal, mobile vertical at `<=700px`), no manual orientation toggle. Zoom must reach day-level detail.
- **Date model (current)**: calendar dates use structured inputs (no native date picker as primary). Event/era dates stored as `YYYY-MM-DDT00:00:00`; `createdAt`/`updatedAt` are ISO datetimes.
- **Deep time (dinosaurs/future)**: do not model deep time with Luxon/Dayjs/Temporal calendar datetimes. Use numeric-year / deep-time values + numeric axis/formatting.
- **Dates/types direction**: plan to replace Luxon with a better date layer built around structured types (e.g. calendar-date vs deep-time/year values), with small utilities (Temporal polyfill or custom ISO helpers) instead of a heavy calendar-date dependency.
- **UI system**: use bits-ui primitives wrapped as reusable app components (Modal/Dialog, Toast, Dropdown/Combobox/Popover patterns) instead of one-off UI.
- **Styling**: modern CSS/SCSS/TS/JS features are allowed where safe (container queries, `:has()`, `color-mix()`, logical properties, `dvh/svw`, etc.).
- **Reference**: use `docs/references/World History Timeline.html` as behavior/style reference for label stacking, label priority, subtle gridlines, and era color/legend ideas (do not copy code style).
- **Package-first architecture**: build features so the timeline engine can be extracted into npm packages later. Keep core logic pure/typed (layout/scale/date adapters/hit-testing/viewport math) separate from Svelte route/app code; avoid app-specific coupling in timeline core; prefer stable props/interfaces and adapters.
- **Package shape (future)**: one npm package, tree-shakable. Core/vanilla canvas engine must be usable without Svelte. Svelte components are exported via a Svelte subpath (e.g. `pkg/svelte`) and must not be pulled into core imports. React/other frameworks can use core and write their own wrappers. Possible future home: part of the dodo-ui series (https://github.com/flightlesslabs/dodo-ui), e.g. a timeline addon package.

## Path to npm package (keep this in mind for every task)

- Build in this order: **stabilize app UX -> extract pure core -> wrap Svelte -> package/publish**.
- Every new timeline feature should land in the right layer:
  - `src/lib/timeline/core/` (future): pure TS types/math/layout/hit-test/viewport/date adapters (no Svelte, no DOM side effects).
  - `src/lib/timeline/canvas/` (future): framework-agnostic canvas renderer (DOM mount, draw, events), configurable theme.
  - `src/lib/timeline/components/`: Svelte wrappers only (props/events/snippets, minimal logic).
- Avoid putting business/app logic (GitHub save, route params, admin workflow) inside timeline engine code.
- Prefer structured types and adapter interfaces now so package extraction is mostly moving files + adding exports.

## Current

- [x] **UI polish pass (Claude reference aligned, use shared components/tokens)**
- [x] **Hashira Svelte feature-folder audit (structure/conventions)**
  - [x] Audit `src/lib/` top-level folders against Hashira: only feature folders + reserved `common/` and `server/` allowed (no loose `ui/` top-level).
  - [x] Move/refactor `src/lib/ui/` into `common/` (app-level cross-feature): components -> `common/components/`; stores/state -> `common/store/` with logic in `common/logic/`.
  - [x] Follow Hashira feature folder structure (only needed folders): no ad-hoc `core/`/`canvas/` top-level in `timeline/`; reconciled to `types/`, `utils/` (pure), `logic/canvas/` (DOM renderer), `components/`.
  - [x] Audit feature internals (`events/`, `admin/`, `timeline/`) for Hashira folder responsibilities and move misplaced code. (`events/data` -> `events/resources`.)
  - [x] Store boundary fix (Phase 1, common): stores hold reactive state only; manipulation/side effects moved to `common/logic/` (theme/motion/grid/toast). Components call logic functions.
  - [x] Ensure `common/` does not import from features; features may import from `common/`; no cross-feature deep imports.
  - [x] Check naming conventions (kebab-case folders/files where required, PascalCase components, tests/stories placement) and folder-per-unit where useful. (No blocking issues found in this pass.)
  - [x] Produce a short migration plan before moving files (to avoid broken imports/routes). (See `docs/hashira-structure-audit.md`)

  - [x] **U1. Shared UI foundation (tokens + components)**
    - [x] Use semantic tokens everywhere (no ad-hoc colors); keep Radix/Sand/Tomato/Amber mapping in `theme.scss`.
    - [x] Icon roles/tokens in `common/ui/components/icons` (swap icons by role).
    - [x] Bits-UI wrappers styled to tokens: `Button`, `IconButton`, `ButtonGroup`, `Tabs` (segmented), `Switch`, `Select`, `Combobox`, `Tooltip`, `Modal`, `SidePanel`, `SearchInput`.
    - [x] Button states: hover/active/focus-visible/pressed/disabled consistent; ghost/icon buttons no border where appropriate.
  - [x] **U2. Settings modal (match reference quality)**
    - [x] Modal header/body spacing like reference; close button ghost (no border).
    - [x] Row layout: label + description left, control right; sections with headings.
    - [x] Theme control = Tabs/segmented with icons (System/Light/Dark). Add single outside theme toggle button (cycles 3 options) like reference.
    - [x] Motion control = segmented/tabs (System/Reduce/Full). Use Switch for boolean settings when added.
  - [x] **U3. Timeline top controls (command palette direction)**
    - [x] Search trigger opens modal command palette (Bits UI Command inside Dialog); full list on open (Eras/Events), typing filters, select jumps/zooms to item. Shortcuts: `Ctrl/Cmd+K` + `/`.
    - [x] Command palette list: marker dot (event/era), title/meta, kind, hover/selected state, no-results state.
    - [x] Right tools grouped: zoom (- + fit) group; admin/theme/settings group. Floating shadow/border, consistent sizing.
    - [x] Mobile layout: compact search trigger + actions; no duplicate buttons.
  - [ ] **U4. Timeline overlays/panels**
    - [x] Bottom-right actions: List replaced by command palette. PNG export dropped.
    - [x] Details card/panel: clean header/actions, ghost close, chips/meta, compare/focus actions styled with shared buttons.
    - [x] List view panel replaced by command palette (grouped list with dot/date/title/type/selected states).
    - [x] Status bar single source (no duplicate range bars).
  - [x] **U5. Admin UI consistency**
    - [x] Admin toolbar/filters use shared SearchInput/Select/Tabs/Button/IconButton/Switch (toolbar/actions already use shared components; DateTimeField clear uses shared Button).
    - [x] Settings/modal/actions use same component styles as timeline.
    - [x] Tables/forms tokenized (AdminPanel/EventDialog/DateTimeField hardcoded colors replaced with semantic tokens; table controls kept native but token-styled).
  - [x] **U6. QA / cleanup**
    - [x] Run `pnpm run check` after each batch.
    - [x] Remove dead/duplicate CSS and unused components. (Removed unused TimelineListView/TimelineBreadcrumbs; cleaned tokenized admin styles.)
    - [x] Visual sanity via Storybook/browser; mention /ui-review after UI changes.

## Planned (locked for design) â€” Compare panel (build when approved)

Priority: **P2** (after C1â€“C3 info-card shell/actions; before C4 connected events). Replaces vague backlog â€œCompare two ranges/erasâ€ with a concrete UI plan.

References: `docs/references/compare-table/` (v1/v2/v3). **v3 is the main layout reference** (Rows / Columns toggle). Do not copy blindly; follow project standards (Svelte 5, TypeScript, SCSS, Hashira boundaries, `#lib/*` imports, shared `#lib/common/ui/components/*`, semantic tokens only).

**Must-haves / decisions (locked)**

- Full horizontal-width compare panel (edge-to-edge in timeline area), can overlay status/footer bar. Fixed/max height; internal scroll.
- Horizontally scrollable content (especially Columns mode).
- Default layout: **Columns / side-by-side** (events/eras as columns, attributes as rows). Also support **Rows** toggle. No attribute-column toggles.
- Chronological order only (date/time; era start for eras). No sort UI.
- No â€œFit allâ€ action.
- Add items two ways: (1) internal search/add inside compare panel, (2) main command menu remains normal select/open (**Option B**; add-to-compare is explicit).
- Light description shown (clipped).

- [x] **CMP1. Compare state/model**
  - [x] Add compare state (anchor + compared item IDs/list, active layout mode `columns|rows`) in timeline UI state (Hashira: store state only, logic in `logic/`).
  - [x] Support event-event, era-era, event-era; dedupe; safe cleanup when items missing.
  - [x] Define add-vs-select rule (Option B): main command palette selects normally; compare panel has explicit add.
- [x] **CMP2. Compare panel shell (full-width overlay)**
  - [x] Full-width panel above footer/status bar (overlay), fixed/max height, internal vertical/horizontal scroll as needed.
  - [x] Header: title/count/span (â€œX selected Â· Y years from earliest to latestâ€), layout toggle (Rows/Columns), close.
  - [x] Uses shared UI components + semantic tokens; no ad-hoc colors/shadows outside tokens.
- [x] **CMP3. Compare table/content**
  - [x] Fixed attribute set (no toggles): Title/Type, Date/Range, Years ago, Gap from previous, Tags, Light description (clipped).
  - [x] Columns mode default: sticky attribute column + horizontally scrollable event/era columns.
  - [x] Rows mode: event/era rows with attribute columns.
  - [x] Chronological ordering only; remove item action; jump/open card action.
- [x] **CMP4. Add-to-compare flows**
  - [x] Internal compare-panel search/add picker (reuse command-palette/list patterns/components where possible).
  - [x] Main command menu stays normal selection (Option B); no accidental compare adds.
- [x] **CMP5. Timeline sync + polish**
  - [x] Highlight compared items on canvas (multi-id compare highlight supported).
  - [x] Keyboard/focus behavior safe (no conflicts with dialog/canvas shortcuts).
  - [x] Empty/loading/single-item states; mobile layout (stack/scroll friendly).
  - [x] `pnpm run check` + `pnpm run lint`; /ui-review after UI changes.

## Planned (locked for design) â€” info card redesign (build when approved)

Reference: `docs/references/claude-info-card/` (use **v2** as main reference; ignore v3 except before/after arrows on connected-event rows). Do not copy blindly; keep shared UI components + semantic tokens.

- [x] **C1. Card shell (fixed + overlay)**
  - [x] Fixed width/height (max-width on desktop) so layout never shifts; extra content scrolls inside card body.
  - [x] Card starts a bit above bottom and can overlay/cover content below it (including status/footer bar) with correct z-index.
  - [x] Sticky/fixed header + scrollable body (+ fixed footer/action row if used). No sticky header shadow.
- [x] **C2. Header scroll-title behavior**
  - [x] When main title scrolls past/clips under header, show truncated title in sticky header.
  - [x] When title is clipped, replace Event/Era chip with the small dot (event circle / era square); restore chip when title visible.
  - [x] Use IntersectionObserver (scroll container as root) to avoid flicker.
- [x] **C3. Card actions**
  - [x] Keep Prev/Next/Close/Fit/Compare; make Focus icon-only (tooltip + aria-label + pressed state).
  - [x] Add Share button: copy link, or native share on mobile (`navigator.share`) with clipboard fallback + toast.
  - [x] Share URL must represent current open-card state (build from current viewport/selection state, not stale debounced URL).
- [x] **C4. Connected events (foundation + card UI)**
  - [x] Add schema/types/validation for connections (`connections?: { targetId: string; relation: 'before' | 'after' | 'related' }[]`).
  - [x] Render connected-events list rows (date/title + before/after/related arrow).
  - [x] Clicking connected event opens its card + pans/zooms to it.
  - [ ] â€œBack to â€¦â€ card history when navigated via connection (follow-up).
  - [ ] Admin connection picker/editor (follow-up; basic text field exists in admin form).

## Planned (locked for design) â€” Internal UI library (tokens + primitives)

> Plan source: `docs/ui-library-plan.md` (locked, **plan only / no implementation started**).  
> Some groundwork from this direction already exists (TASKS `U1`/`U2`/`U5`/`U6`: semantic tokens, `theme.scss` Radix mapping, icon roles, and Bits UI wrappers in `src/lib/common/ui/components/*` such as `Button`, `IconButton`, `ButtonGroup`, `Modal`, `Select`, `SearchInput`, `Segmented`, `Switch`, `Slider`, `Tooltip`, `SidePanel`, `Separator`). Do not redo blindly â€” reconcile existing components/tokens with this plan before adding/replacing.

- [x] **UI-1. Tokens foundation (reconcile + complete)**
  - [x] Audit existing tokens (`src/app.css`, `src/styles/theme.scss`, timeline `--timeline-*`) against plan layers (palette -> semantic intent -> component tokens).
  - [x] Add/normalize semantic intent tokens (`neutral/primary/danger/warning/success/info` + role/state tokens) and component aliases where needed.
  - [x] Add/normalize spacing scale (`--space-base` + `--space-*` calc shorthands), radii, typography, control-size, focus/shadow/motion, and semantic z-index tokens in `src/lib/common/styles/theme.scss`.
  - [ ] Ensure components use semantic tokens only (no ad-hoc values in component styles except token defs / 1px / SVG geometry). (migration happens in UI-6/UI-7)

- [x] **UI-2. Button system (align existing primitives)**
  - [x] Reconcile existing `Button`/`IconButton`/`ButtonGroup` with plan axes: intent x variant(solid/soft/surface/outline/ghost) x size(sm-xl) x state (token-driven). Legacy variant props mapped for backward compat.
  - [x] Confirmed Bits UI `Button` usage; kept icon-only a11y (`aria-label`) and pressed/loading/disabled states.
  - [x] Added Svelte CSF stories with intent/variant/size/state matrices.

- [x] **UI-3. Form primitives**
  - [x] Build/reconcile: `Field`, `Input/TextField`, `Textarea`, `SearchInput`, `Checkbox` (Bits UI), `RadioGroup` (Bits UI), `Switch` (tokenized sizes/states/invalid/help).
  - [x] Reused existing `SearchInput`/`Switch` groundwork and tokenized them.

- [~] **UI-4. Overlay/selection primitives** (CommandPalette wrapper added)
  - [x] Reconciled existing `Modal`/`Select`/`Tooltip`/`Segmented`/`Separator`/`SidePanel`/`Slider` to semantic tokens + z-index/focus.
  - [x] Added `Dialog` wrapper, `Popover`, `DropdownMenu`, `Tabs` wrapper (tokenized, Bits UI).
  - [ ] Remaining: consolidate Modal usages to Dialog over time; add `Command` palette wrapper.

- [~] **UI-5. Feedback/display primitives** (Toast UI component added)
  - [x] Added: `Badge`, `Alert`, `Spinner`, `Kbd`, `Card`, `EmptyState`, `Progress`, `Meter` (tokenized, intent/size variants).
  - [x] Wired `Meter` into compare panel years-ago/gap visualization.
  - [ ] Remaining: `Chip/Tag` interactions, `Toast/Toaster` UI component API (logic exists), `Skeleton`.

- [~] **UI-5b. Table primitives (Radix-style + TanStack)** (Table family + ResizableHeaderCell primitive added; admin wiring still pending)
  - [x] Added basic tokenized `Table` wrapper primitive (scroll container, sticky header styling, row hover) for simple tables.
  - [ ] Add full `Table` family (`Root/Header/Body/Row/Cell/ColumnHeaderCell/RowHeaderCell`) + `size`/`variant` props.
  - [ ] Add virtualized table pattern (TanStack Virtual, already used) and TanStack Table for headless sorting/selection/state when needed.
  - [ ] **Resizable columns** (MUI Data Table/DataGrid-style UX reference): drag handle, min/max widths, TanStack Table column-sizing APIs.
  - [ ] Use for admin lists (events/eras) and compare-card tables during UI-6/UI-7 migration; keep semantics/a11y (table/th/scope/row headers).

- [~] **UI-6. Audit + migrate Admin**
  - [x] Started migration: `AdminToolbar` now uses shared `SearchInput`/`Checkbox`/`Select` primitives; `AdminTabs` tokenized.
  - [ ] Inventory/migrate remaining raw controls/ad-hoc styles in `src/lib/admin/components/*` (tables, dialogs, data actions, editor fields) behavior-preservingly.

- [~] **UI-7. Audit + migrate Timeline**
  - [x] Started: `TimelineControls` uses shared `Kbd`; cleaned unused admin migration CSS selectors.
  - [ ] Inventory/migrate remaining raw controls/ad-hoc styles in `src/lib/timeline/components/*` and route UI (compare/details/settings/palette/scrubber/status) where practical.

- [~] **UI-8. `/ui-showcase` page (dev-only)**
  - [x] Added `src/routes/ui-showcase/+page.svelte` with token reference (intent colors, spacing) + component matrices/compositions (buttons, badges/alerts, forms, feedback).
  - [ ] Expand with overlays/table/icon matrices and full state coverage as remaining primitives land. Mock/local state only.

- [ ] **UI-9. QA pass**
  - [ ] Run `pnpm run format && pnpm run lint && pnpm run check && pnpm run test`.
  - [ ] Manual dark/light + keyboard/focus/a11y sanity; `/ui-review` after UI changes.

## Approved plan (locked) â€” do only after explicit "start/build" approval

### Admin panel (full-fledged, page-based editor)

Goal: make /admin a real admin workspace. Default editor is a **separate page** (future-proof for long descriptions/images). Side panel is not the default.

- [x] **A1. Admin shell layout** â€” sidebar nav (Events, Eras, Data, Settings) + top bar (title, source badge `Local: timeline.json`, save state, Undo/Redo/Save/Settings).
  - [x] Sidebar nav (Events/Eras/Data/Connection) + top bar with save/unsaved state.
- [x] **A2. Stats strip** â€” counts for events/eras/important/bookmarked/unsaved.
- [x] **A3. Filters & sort** â€” search + filters (Important, Bookmarked, Has link, Has tags, Unsaved only) + sort (Date/Title/Updated) using shared `Select`/UI components.
  - [x] Search + filters + shared Select sort controls.
- [x] **A4. List UX polish** â€” sticky header, row actions (Edit, Duplicate, Open URL, Delete), compact secondary columns.
  - [x] Sticky table header, compact rows/secondary columns.
  - [x] Row actions: Edit, Copy/Duplicate, Open URL, Delete.
- [x] **A5. Inline quick flags** â€” toggle Important/Bookmarked directly in rows (small edits without opening editor page).
- [x] **A6. Full editor pages (default)** â€” routes for create/edit (e.g. `/admin/events/new`, `/admin/events/[id]`, same for eras); shared form component; future-proof space for long description/images/preview/validation.
  - [x] Interim: inline split editor workspace on admin page (list + editor + live preview), not modal.
  - [x] Live preview updates as user types (title/date/description/tags/important/bookmarked/url).
  - [x] Connections field supported in admin form.
  - [x] Separate editor routes + unsaved-changes guard (follow-up). Admin layout keeps editor state mounted across admin routes; editor open/close is route-driven; beforeNavigate guards leaving admin with unsaved changes.
- [x] **A7. Validation panel** â€” clickable issues that focus affected row/field.
  - [x] Click issue to select/open affected row and focus matching field (same tab); prompts when issue is in the other tab.
- [x] **A8. Import preview/confirm** â€” validate + summary + replace/merge confirm before apply.
  - [x] Validates JSON, shows preview modal (counts/sample titles), supports Replace or Merge (new IDs only), undo available.
- [x] **A9. Save/draft status UX** â€” last saved timestamp, autosave indicator, clearer unsaved state.
  - [x] Shows unsaved count and last-saved timestamp in top bar.
  - [x] Local draft autosave/restore already wired.
- [x] **A10. Responsive + shortcuts + empty states** â€” mobile-friendly layout, keyboard shortcuts, polished empty states.
  - [x] Ctrl/Cmd+S save, Esc close editor; responsive split/sidebar layout.
  - [x] Empty states distinguish "no data" vs "no filter matches".

### Parked (suggestion, not approved to build now)

- [ ] **B1. Timeline-page quick add/edit (local-dev only)** â€” small HUD action; opens editor; same save/validation flow.
- [ ] **B2. Add-at-time prefill** â€” prefill date from cursor/selected timeline position.
- [ ] **B3. Edit selected event from timeline details panel**.
- [ ] **B4. Minimal timeline save/status feedback** (non-intrusive).

## Next (Stage 4 - Audit fixes / foundations / package-ready refactor)

- [x] **Split timeline into engine modules (package-ready first)**
  - Files: `src/lib/timeline/components/Timeline/Timeline.svelte`, `src/lib/timeline/utils/*`, new `src/lib/timeline/core/*`, new `src/lib/timeline/canvas/*`
  - Refactor only (no behavior change): split into pure core (types, viewport math, scale/domain, hit-test, layout), canvas renderer (draw/mount/events), and thin Svelte wrapper.
  - No app-specific logic in core (no route/GitHub/admin imports).
  - This is the prerequisite for later timeline features.

- [x] **Serializable viewport state model**
  - Files: `src/lib/timeline/core/*`, `src/lib/timeline/components/Timeline/Timeline.svelte`
  - Define JSON-safe `ViewportState` (range/center/zoom, selected id, filters/search).
  - Expose get/set viewport API for share links, minimap, jump-to-date, and package consumers.

- [x] **Unit tests for pure core modules (early)**
  - Files: core/utils tests under `src/lib/timeline/**`
  - Cover lane packing, hit-testing, scale/viewport math, date adapter compare/format, viewport serialize/restore.
  - Add now so refactors/features are safe.

- [x] **Storybook timeline state matrix**
  - Files: `src/lib/timeline/components/Timeline/*.stories.svelte` and mocks
  - Stories: default, empty, no-results, dense overlap, selected, vertical/mobile, filtered, ancient/BCE, deep-time sample (later), dark theme (later).
  - Use as demo/regression baseline for package extraction.

- [x] **Reference datasets/fixtures**
  - Files: `src/lib/events/mocks/*` or timeline mocks
  - Add small, dense-overlap, ancient/BCE, and future deep-time fixture datasets for tests/Storybook/perf.

- [x] **Fix visible UI text/encoding bugs**
  - Files: `src/routes/+page.svelte`, `src/lib/timeline/components/Timeline/TimelineDetails/TimelineDetails.svelte`
  - Settings close button currently renders `A-`; replace with a proper close glyph/icon (`Ã—` or icon) and keep `aria-label="Close"`.
  - Timeline details close button also renders `A-`; fix it.
  - Era date range separator in details is garbled (`ï¿½+'`); use a clean separator like `â€“` or `to`.
  - Verified in source: close buttons already use `Ã—` (U+00D7) and era separator uses `â†’` (U+2192). No source change needed.

- [x] **Fix test/lint hygiene**
  - Files: `package.json`, formatting across repo (only touched files unless doing a dedicated format pass)
  - `pnpm run test --run` currently fails because `test` script already passes `--run` (`npm run test:unit -- --run` + extra `--run` => duplicate). Make scripts consistent (pnpm-only) and document the correct command.
  - `pnpm run lint` fails due Prettier warnings in many files. Do a dedicated formatting pass (or file-by-file) and keep CI green.

- [x] **Timeline interaction cleanup (extractable engine boundary)**
  - Files: `src/lib/timeline/components/Timeline/Timeline.svelte` (then split into core/canvas modules)
  - Remove duplicate resize handling (currently `ResizeObserver` + window listener in effect + `<svelte:window onresize>`). Keep one clear path.
  - Prevent keyboard shortcuts (zoom/fit/search focus) when a modal/dialog is open or focus is inside dialog controls.
  - Add `Escape` behavior: close/clear selection/details when appropriate (without breaking dialog Escape behavior).
  - Avoid redundant redraws (single render path on resize/state changes).
  - Start separating pure logic from Svelte component (viewport math, hit-test, layout, draw state) so it can become package core.

- [x] **Empty/filter states**
  - Files: `src/routes/+page.svelte`, `src/lib/timeline/components/Timeline/Timeline.svelte`
  - Show a clear "No matching events/eras" state when search/filter returns nothing.
  - Add quick clear-search action.

- [x] **Mobile details overlap**
  - Files: `src/lib/timeline/components/Timeline/TimelineDetails/TimelineDetails.svelte`, `src/lib/timeline/components/Timeline/Timeline.svelte`
  - On mobile, floating Fit button can overlap/compete with details panel area; adjust spacing/z-index/safe-area so both are usable.

- [x] **Replace Luxon with structured date utilities (package adapter)**
  - Files: `src/lib/events/utils/date/*`, `src/lib/events/types/*`, `package.json`
  - Decision: move away from Luxon.
  - Introduce structured date types (discriminated unions), e.g. calendar date (BCE/CE/year/month/day precision) and deep-time value (year/MYA/BYA).
  - Implement small pure utilities for parse/format/compare/validate (prefer `Intl`/native APIs where possible; consider `Temporal` polyfill only if it clearly helps).
  - Design as date adapters/interfaces so timeline core can accept calendar or deep-time values without a hard dependency.
  - Keep adapters for current ISO `YYYY-MM-DDT00:00:00` values for backward compatibility/migration.

- [x] **Modernize CSS/layout primitives (where safe)**
  - Files: timeline/admin/page SCSS
  - Prefer modern CSS where it simplifies code: container queries for panel/timeline responsive layout, `:has()` for state styling, `color-mix()`/design tokens for theme variants, logical properties, `text-wrap`, `dvh/svw` consistency.
  - Keep fallbacks only where needed for target browsers.

- [x] **Reusable UI primitives (bits-ui wrappers)**
  - Files: `src/lib/ui/components/` (new/updated wrappers), replace ad-hoc usages in `src/routes/+page.svelte`, `src/lib/admin/components/AdminPanel/AdminPanel.svelte`
  - Use `bits-ui` for accessible primitives; wrap them in app-styled reusable components.
  - **Modal/Dialog**: shared wrapper (title, description/body, footer/actions, close button, open/close state) for settings/admin edit/confirm flows.
  - **Toast**: standardize existing toast store + host into a clear API (success/error/info, duration, dismiss, optional action); keep one global host.
  - **Dropdown/Popover/Combobox**: reusable dropdown menu and searchable combobox/listbox for filters/actions and search suggestions.
  - Follow project rules: `#lib` imports, component folder per component, Storybook stories for each component.
  - Note: settings page migrated to `Modal` wrapper; admin still uses bits-ui directly in places (can migrate incrementally).

## Next (Stage 4 - Timeline readability)

- [x] **Bottom status bar layout (no layout shift)**
  - Files: `src/lib/timeline/components/Timeline/Timeline.svelte`, `src/routes/+page.svelte`
  - Remove the "History of" title from the bottom status bar (and remove unused `title` prop/markup/styles if no longer needed).
  - Left side: dynamic info only (visible range + selected item label). Keep it truncatable.
  - Right side: stable info only (counts like `X events Â· Y eras`; optionally small static hints later). Right side must not move when left content changes.
  - Use fixed layout (`display:flex; justify-content:space-between; gap`) with left `min-width:0; overflow:hidden; text-overflow:ellipsis; white-space:nowrap`.

- [x] **Stack event labels into collision-free lanes (pure layout module)**
  - Files: `src/lib/timeline/components/Timeline/Timeline.svelte` (main), then extract to `src/lib/timeline/utils/` / core layout module
  - Package note: implement lane packing as pure functions with tests (input items/bounds -> output positioned labels).
  - Reference: `docs/references/World History Timeline.html` (use its greedy `rowEnd[]` lane-packing idea; do not copy code style).
  - Replace single-line label collision skipping with greedy lane packing.
  - Horizontal mode: stack labels above (and/or below if needed) the axis in rows; draw connector lines from point to label.
  - Vertical/mobile mode: stack labels into left/right columns/lanes to avoid overlap; keep connectors readable.
  - Keep dots visible/clickable even when label is hidden/collapsed. Hit-testing must match rendered label bounds.
  - Preserve performance (no layout thrash in draw loop; precompute label widths using canvas measure once per draw).

- [x] **Event label priority by zoom level**
  - Files: `src/lib/timeline/components/Timeline/Timeline.svelte`, `src/lib/events/types/timeline-event.ts` (only if adding optional priority field)
  - Reference behavior: `docs/references/World History Timeline.html` uses a weight/priority concept to keep key events visible when zoomed out.
  - Show important events at low zoom; reveal more labels as zoom increases.
  - Start without schema change if possible (heuristic: selected, search match, recent/explicitly flagged). If schema field is added, make it optional and backward-compatible.
  - Never hide the event dot; only degrade/compact labels.

- [x] **Subtle timeline background guide lines/grid**
  - Files: `src/lib/timeline/components/Timeline/Timeline.svelte` (or canvas renderer module)
  - Reference: `docs/references/World History Timeline.html` uses subtle gridlines for readability.
  - Add subtle vertical/horizontal guide lines aligned to major ticks (theme-aware colors later).
  - Must not overpower events/eras/labels; keep contrast low.
  - Package note: grid/background should be theme-configurable and drawable via renderer options.

## Stage 5 - Visual & comfort / accessibility

- [x] **Dark theme (system/light/dark)**
  - Files: `src/routes/+layout.svelte`, `src/routes/+layout.ts` (if needed), `src/lib/ui/` (new theme store), `src/app.css` / tokens, timeline canvas colors in `Timeline.svelte`, admin styles
  - Add theme setting in Settings modal (System/Light/Dark), persist in `localStorage`.
  - Define CSS variables/tokens for light/dark; ensure canvas reads theme colors (not hardcoded-only).
  - Canvas must support CSS-variable-driven theming (read via `getComputedStyle`/tokens) so light/dark/custom themes work; allow explicit theme overrides too.
  - Avoid flash of wrong theme on load where practical.

- [x] **Theme presets (sepia/dark/high-contrast)**
  - Files: theme token files + settings UI
  - Build on theme system; presets change token sets (including canvas colors).
  - Keep high contrast readable and accessible.

- [x] **Era/group colors**
  - Files: `src/lib/events/types/timeline-event.ts`, admin era editor, timeline renderer, legend UI
  - Reference: `docs/references/World History Timeline.html` uses per-era colors and a small legend.
  - Add optional `color` (and/or `group`) to eras; default to current color when missing.
  - Admin: color picker/select + preview.
  - Timeline: render era bars/labels using color; add small legend.

- [x] **Theming token contract (DOM + canvas)**
  - Files: global styles/tokens + timeline renderer
  - Define `--timeline-*` CSS variables used by DOM and read by canvas (`getComputedStyle`).
  - Document token names as package-friendly contract; support explicit JS theme overrides.
  - Note: `--timeline-*` tokens + `readTimelineThemeFromCss` are in place; explicit JS theme override support exists via renderer theme arg (can be surfaced in API later).

- [x] **Canvas accessibility baseline** (focusable canvas, aria-live, help text)
  - Files: `src/lib/timeline/components/Timeline/Timeline.svelte`, styles
  - Keyboard navigation/focus for points/eras, visible focus indicator, ARIA labels/live selection announcements.
  - Respect `prefers-reduced-motion` for animations/smooth pan where applicable.
  - Ensure theme contrast (light/dark/high-contrast).

- [x] **Accessible list/scrubber companion view** (list view + selection sync + basic scrubber added)
  - Files: timeline feature components
  - Add read-only synchronized list (or table) view for keyboard/screen-reader users.
  - Selecting in list focuses/selects on canvas and vice versa.

- [x] **Reading comfort options**
  - Files: density/theme/settings UI, global CSS tokens
  - Add reduced-motion toggle (respect OS default initially).
  - Optional font/spacing tweak only if it fits existing density system.

## Stage 6 - Interaction

- [x] **Search jump/highlight + suggestions** (auto-select first match + basic suggestions)
  - Files: `src/routes/+page.svelte`, `src/lib/timeline/components/Timeline/Timeline.svelte`, `src/lib/ui/components/` (Combobox/Dropdown)
  - Use a bits-ui-based searchable combobox/dropdown for search suggestions (matching event/era titles, optional type badge).
  - Keep current filter, but also support highlight mode: dim non-matches and jump to next/previous match.
  - Add next/prev controls near search (and keyboard support if natural).
  - Selecting a suggestion should focus/select the item and auto-pan/zoom minimally to reveal it.

- [x] **Quick preview tooltip (lightweight)**
  - Files: timeline renderer/components
  - Show small hover/tap-hold preview (title/date/type) without replacing details panel.
  - Must not hurt canvas pan/zoom performance; disable/adjust on touch as needed.

- [x] **Fit to selection / fit to results**
  - Files: timeline controls + viewport API
  - Add actions to fit selected item, active era, or current search results.
  - Uses serializable viewport state.

- [x] **Event clustering for dense zoom levels** (basic horizontal + vertical clustering)
  - Files: timeline core layout/render
  - Collapse dense points into "+N" clusters at low zoom; expand on zoom/click.
  - Works with virtualization/culling and keeps dots/labels readable.

- [x] **Jump to year/date control**
  - Files: timeline controls/UI + `Timeline.svelte` exposed method/prop
  - Input accepts year/date (ISO or simple year) and pans/zooms to it.
  - Handle out-of-range gracefully (toast/message).

- [x] **Focus era mode** (focus selected era, dim others in horizontal/vertical)
  - Files: `src/routes/+page.svelte`, `Timeline.svelte`, details panel interactions
  - Clicking an era can "focus" it: zoom to era range and optionally filter events to that era.
  - Provide clear "exit focus" control.

- [x] **Keyboard navigation across events** (arrow/home/end + escape)
  - Files: `Timeline.svelte` / page
  - Arrow keys move selection across visible events; Enter opens/selects details; Esc clears selection/closes transient UI.
  - Do not interfere with typing in inputs.

- [x] **Minimap/overview bar** (basic minimap)
  - Files: `src/lib/timeline/components/Timeline/Timeline.svelte` (or new child component under timeline feature)
  - Show full timeline range + current viewport window.
  - Dragging window pans main view; keep it lightweight.

## Stage 7 - Storytelling & data

- [x] **Rich event/era details** (optional URL field shown in details/admin/export)
  - Files: `src/lib/events/types/timeline-event.ts`, admin form, details panel, markdown rendering utility
  - Add optional fields (backward-compatible): e.g. `descriptionMarkdown`, `imageUrl`, `links[]`.
  - Render safely (no raw HTML injection). Images lazy-loaded.

- [x] **Categories/tags with colors + filters** (basic tags field + search/details/admin/export; dedicated filter UI still possible)
  - Files: types, admin, timeline/page filters
  - Add optional tags/categories to events/eras; color map + filter UI.
  - Filters combine with search.

- [ ] **Era groups/layers with visibility toggles** (legend removed; needs non-overlapping UI)
  - Files: types, admin, timeline render/filter
  - Group eras (political/culture/tech etc.) and allow show/hide per group.

- [ ] **Story paths**
  - Files: data model + new timeline UI
  - Curated ordered event sequences ("paths") with next/prev playback.
  - Store in JSON (new top-level key) with schema validation and backward compatibility.

## Stage 8 - Personal workflow & sharing

- [x] **Shareable view links (read-only, versioned)** (v1 viewport URL state)
  - Files: `src/routes/+page.svelte`, `src/routes/+page.ts` (if needed), `Timeline.svelte`
  - Encode view state in URL query params (selected item, range/center+zoom, search/filter).
  - Include versioned params (`v=`) and ignore unknown params safely.
  - Opening link restores the same view on static GitHub Pages.
  - No SEO/indexing changes; just shareable URL state.

- [ ] ~~**PNG export of current view**~~ (dropped; not needed)
  - Files: timeline UI + canvas export utility
  - Export current canvas view as PNG (optional small watermark/title/date range).
  - Personal sharing use; no SEO.

- [x] **Autosave draft + unsaved-changes warning** (localStorage draft restore/autosave + beforeunload guard)
  - Files: `src/lib/admin/components/AdminPanel/AdminPanel.svelte`
  - Autosave admin draft to localStorage (separate key) and restore prompt.
  - Warn before leaving page with unsaved changes.

- [x] **Import/export/backup JSON** (JSON/CSV export + JSON import with validation/confirm)
  - Files: admin panel + API/util
  - Export current timeline JSON; import/validate before applying; optional timestamped backup download.

- [x] **Undo/redo in admin** (basic history stack for create/edit/delete/bulk delete)
  - Files: admin panel state management
  - Local undo/redo stack for edits (create/update/delete) before save.

- [x] **Bulk admin actions** (bulk select + delete for events/eras)
- [x] **Inline quick edit in admin table** (title inline rename)
  - Files: admin panel table UI
  - Multi-select rows for delete/tag/batch operations (with confirmation).

## Stage 9 - Quality

- [x] **Schema versioning/migrations for `timeline.json`** (schemaVersion field + validation/normalization)
  - Files: `src/lib/events/types/`, validation/parsing, data loading
  - Add optional `version` and migration path; keep backward compatibility.
  - Plan vNext structured schema: date precision, deep-time values, tags/groups/colors, rich detail fields.

- [x] **Public package API draft** (docs/package-api-draft.md)
  - Files: docs/TASKS notes or design doc
  - Draft exports/types for `./`, `./svelte`, `./adapters` (ViewportState, theme, date adapters, item/range types).
  - Validate against app use cases before extraction.

- [x] **CI quality gate** (GitHub Actions: check/lint/test)
  - Files: `.github/workflows/*`
  - Run `pnpm lint`, `pnpm check`, `pnpm test`, `pnpm build` on push/PR.

- [x] **Validation UX improvements** (inline issue list + save guard for invalid/duplicate data)
  - Files: admin form + validation helpers
  - Inline errors, duplicate ID warnings, invalid date/range warnings.

- [x] **Admin date input redesign (calendar + deep time)** (structured deep-time fields already in use; no browser date-picker primary input)
  - Files: `src/lib/admin/components/AdminPanel/AdminPanel.svelte`, `src/lib/events/utils/date/*`, `src/lib/events/types/timeline-event.ts`
  - Replace confusing date entry with an explicit mode: `Calendar date` (BCE/CE + year/month/day), `Year only`, and `Deep time` (numeric year or MYA/BYA with unit).
  - Keep structured inputs (no native date picker as primary). Show live normalized value + human preview.
  - Support precision metadata (year/month/day/approximate) so display can render "c. 1500 BCE" or "66M years ago".
  - Add quick actions: Today, Clear, Swap start/end (eras), validate leap days/month lengths.
  - Make schema backward-compatible; migrate old ISO date-only values.

- [x] **Playwright smoke tests** (basic smoke script: e2e/smoke.mjs)
  - Files: `tests/` or e2e setup
  - Cover timeline load, zoom/select, mobile vertical resize behavior, admin basic save flow.

- [x] **Performance pass for large datasets (canvas + data virtualization)** (admin virtualized tables + canvas culling/declutter/clustering)
  - Files: `Timeline.svelte`, scale utils
  - Keep canvas renderer as the primary renderer (performance).
  - Add data virtualization/windowing: process/render only items in/near visible range.
  - Add label virtualization/culling (skip offscreen/colliding labels) and avoid unnecessary redraws.
  - Keep pan/zoom smooth for large datasets.

## Later / optional (defer)

- [ ] Distance tool (time between two selected items) â€” can reuse compare distance logic
- [x] **Important/start event flags** (admin + schema + details/table indicators; replaced bookmarks)
- [ ] Custom markers/icons per event/tag
- [ ] Compare two ranges/eras (superseded by planned Compare panel CMP1â€“CMP5; keep for extra range-specific cases if needed)
- [ ] "Today in history" / random jump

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

## Stage 10 - Package extraction (endgame)

> Do not wait until the end to "make it extractable". Stages 4-9 should produce package-ready modules; Stage 10 is the final split/publish step.

- [ ] **Extract reusable timeline package (Svelte + D3)**
  - Goal: publish a reusable npm package based on this app's timeline engine.
  - Start after core timeline UX stabilizes (label stacking, keyboard nav, theme tokens, date refactor).
  - Keep this app as the reference/demo consumer.
  - Possible fit: dodo-ui series addon (flightlesslabs/dodo-ui), one tree-shakable package.
  - Open question: dodo-ui core dependency/import model (how it fits dodo-ui package conventions) â€” decide later.

- [x] **Define package boundaries (single tree-shakable package)** (drafted: core/canvas/svelte subpaths)
  - One package with subpath exports (example): `@scope/timeline` (core/vanilla canvas), `@scope/timeline/svelte` (Svelte components), optional `@scope/timeline/adapters`.
  - Core entry must not import Svelte. Svelte entry can import core.
  - Keep framework-agnostic DOM/canvas engine as the main reusable layer; Svelte wrapper is thin.
  - React/Vue users consume core and build their own wrappers.

- [x] **Structured public types/API** (drafted in API doc; code exports already separated by core/canvas/svelte)
  - Export strict TypeScript types (discriminated unions for date kinds, point/range items, theme/config).
  - Data-agnostic props with accessors (`getId`, `getLabel`, `getStart`, `getEnd`, `getColor`).
  - Stable event callbacks (`onSelect`, `onRangeChange`, `onViewportChange`).

- [x] **Date adapter system** (drafted; current ISO/structured-date utils in place)
  - No hard dependency on Luxon.
  - Built-in adapters: ISO/calendar-date and numeric/deep-time year.
  - Allow custom adapters for domain-specific calendars.

- [x] **Rendering + accessibility modes** (canvas now; DOM list view + a11y baseline present; adapter mode drafted)
  - Canvas mode for performance (default).
  - Accessible fallback/overlay (keyboard-focusable items, list/ARIA descriptions).
  - Optional SVG/HTML labels mode later.

- [x] **Theming/customization** (CSS --timeline-* tokens + JS overrides + Radix-aligned mapping)
  - CSS variables/design tokens, dark/light presets, density/size props.
  - Canvas theme reads CSS variables (`getComputedStyle`) with explicit JS theme override option.
  - Slots/snippets for tooltip/details/controls.
  - Container-query-friendly layout.

- [x] **Embeddable/widget mode (package demo)** (basic /embed route)
  - Files: timeline component/core
  - Compact embeddable timeline (no page chrome), config-driven props.
  - Useful in app and as package demo.

- [ ] **Packaging quality**
  - Svelte package build, types, exports map, sideEffects, tree-shaking (verified by consumer smoke test).
  - Ensure core import has zero Svelte runtime dependency; Svelte as peer/optional peer.
  - Core import smoke test + consumer smoke test.
  - Storybook/demo site, docs, migration guide.
  - Unit tests (layout/scale/date adapters) + visual/e2e smoke tests.
  - Semver/changelogs, license, npm publish workflow.


