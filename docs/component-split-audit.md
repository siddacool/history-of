# Component split audit

Date: 2026-04-04 (branch: `refactor/component-split-audit`)

Goal: split large UI components into focused modules/components (behavior-preserving), per AGENTS rule.

## Size snapshot (Svelte components)

| Lines | File | Priority |
|---:|---|---|
| 1615 | `src/lib/admin/components/AdminPanel/AdminPanel.svelte` | P0 |
| 1192 | `src/lib/timeline/components/Timeline/Timeline.svelte` | P0 |
| 680 | `src/lib/timeline/components/Timeline/TimelineComparePanel/TimelineComparePanel.svelte` | P1 |
| 516 | `src/lib/admin/components/EventDialog/EventDialog.svelte` | P1 |
| 426 | `src/lib/timeline/components/Timeline/TimelineDetails/TimelineDetails.svelte` | P2 |
| 380 | `src/lib/admin/components/AdminErasTable/AdminErasTable.svelte` | P2 |
| 379 | `src/lib/admin/components/AdminPointsTable/AdminPointsTable.svelte` | P2 |
| 365 | `src/lib/common/ui/components/Button/Button.svelte` | P3 (mostly styles; acceptable) |
| 236 | `src/lib/timeline/components/Timeline/TimelineControls/TimelineControls.svelte` | P3 |
| 232 | `src/lib/common/components/SettingsModal/SettingsModal.svelte` | P3 |

## Recommended split order (safe, incremental)

### P0-1: AdminPanel (1615 lines)
**Problem:** one component owns data loading, draft/autosave, undo/redo history, filtering/sort, selection, import/export, navigation, modals, and full page markup.

**Split plan:**
- `AdminPanel.svelte` â€” orchestration only (state wiring + layout shell)
- `admin/logic/` (new, feature-local): `admin-history.ts` (undo/redo stack), `admin-draft.ts` (local draft save/load), `admin-filters.ts` (filter/sort helpers), `admin-import.ts` (parse/merge helpers)
- `AdminPanelHeader/AdminPanelHeader.svelte` â€” top bar (title, source, save state, actions)
- `AdminPanelSidebar/AdminPanelSidebar.svelte` â€” workspace nav/links
- `AdminImportDialog/AdminImportDialog.svelte` â€” import preview/confirm modal
- Keep existing: `AdminToolbar`, `AdminTabs`, `AdminPointsTable`, `AdminErasTable`, `AdminDataActions`, `EventDialog`

**Risk:** medium (lots of state). Do by extracting pure logic first, then markup blocks.

### P0-2: Timeline (1192 lines)
**Problem:** owns viewport math state, draw loop, hit testing, selection, compare state, command palette wiring, URL sync hooks, and rendering container.

**Split plan:**
- `Timeline.svelte` â€” container/orchestration
- `timeline/logic/` helpers (already exists): extract remaining local logic into `timeline-viewport-controller.ts` / `timeline-selection.ts` / `timeline-compare.ts` as pure helpers
- `TimelineCanvas/TimelineCanvas.svelte` â€” canvas element + draw/resize wiring
- `TimelineOverlay/TimelineOverlay.svelte` â€” HUD layering (controls/details/compare/palette/status)
- Keep existing subcomponents: Controls/Details/ComparePanel/CommandPalette/StatusBar/Scrubber/Overview/Minimap

**Risk:** medium-high (canvas/interaction). Extract logic first; keep draw loop stable.

### P1-1: TimelineComparePanel (680 lines)
**Split plan:**
- `TimelineComparePanel.svelte` â€” shell/state
- `CompareTable/CompareTable.svelte` â€” table rendering
- `CompareToolbar/CompareToolbar.svelte` â€” sort/filter/actions
- `compare/` logic: formatting + row derivation helpers (pure TS)

### P1-2: EventDialog (516 lines)
**Split plan:**
- `EventDialog.svelte` â€” shell/open state
- `EventForm/EventForm.svelte` â€” form fields/validation UI
- `EventDialogFooter` or inline section
- move form-state/validation helpers to `admin/logic/event-form.ts`

### P2: TimelineDetails / Admin tables
- `TimelineDetails`: split header/body/connections/footer sections.
- `AdminPointsTable`/`AdminErasTable`: share row/cell/resize logic (small shared helper + table subcomponents) while preserving virtualization.

## Rules for splitting
- Behavior-preserving only; no UX changes during split.
- **Loose trigger rule:** if a block needs its own local wiring/styling (e.g. tab/list/header/sidebar sections like dmin-tabs__list), split it into a component instead of patching the parent.
- Move pure logic to `logic/`/`utils/` (Hashira rule: stores = state only).
- Keep imports `#lib/*`.
- Add/update stories only if component API/structure requires.
- Run `pnpm run check && pnpm run lint && pnpm run test` after each split commit.

## First execution step
Start with **P0-1 AdminPanel logic extraction** (no markup move yet): extract history/draft/filter/import helpers into `src/lib/admin/logic/`. Then split markup.

