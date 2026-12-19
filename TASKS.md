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

## In progress

- [~] **CS-1. Component split audit + refactor** (branches: `refactor/component-split-audit`, `refactor/timeline-controller-split`, merged to `main`)
  - [x] Audit large components and define split plan (`docs/component-split-audit.md`)
  - [x] P0-1 AdminPanel split (logic extraction + markup split) - utils/draft/history/import/selection/IO/settings helpers, controller module, ImportModal/Stats/Sidebar/Header/EditorPage/IssuesList/TablesSection extracted
  - [x] P0-2 Timeline split - extracted `TimelineUiState` (selection/compare/palette state + actions), `TimelinePanels`/`TimelineCanvas`, compare-ref/scrub/motion/navigation/viewport fit/transform helpers, and `TimelineZoomController` (`timeline-zoom.svelte.ts`, owns D3 zoom behavior/transform/attach/animate/scale/timers). `Timeline.svelte` keeps app glue (draw/hit-test/viewport selection wiring) but no longer owns zoom engine internals
  - [x] P1-1 TimelineComparePanel split - header/toolbar/body extracted; prefs+row derivation moved to `#lib/timeline/logic/compare-panel.ts`; dead shell CSS removed
  - [x] P1-2 EventDialog split - preview + `event-form` logic extracted; shell/sections are clear (~300 lines)
  - [x] P2 TimelineDetails/Admin tables split - details header/connections extracted; shared `table-resize` extracted; admin/timeline detail components are at reasonable size

## Dropped

- [x] **B1–B4. Timeline quick add/edit** — dropped by product decision (not planned).





