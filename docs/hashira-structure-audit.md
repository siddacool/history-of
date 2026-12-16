# Hashira structure audit + migration plan

Date: 2026-12-16 (DEATHSTAR)
Scope: `src/lib/*` structure vs `hashira` + `hashira-svelte` rules.

## Summary

Current code works, but the folder structure does not fully follow Hashira Svelte rules. Main issues: a non-reserved top-level `ui/` folder, ad-hoc feature folders (`core/`, `canvas/`), and stores that contain side-effect/manipulation logic.

## Audit findings

### 1) Top-level `src/lib/` violations
- **Violation:** `src/lib/ui/` exists as a top-level folder.
- **Rule:** only feature folders + reserved `common/` and `server/` may live at `src/lib/`.
- **Current contents:** app-level stores/state (`theme`, `motion`, `grid`, `density`, `toast`) and app-level components (`ThemeControl`, `MotionControl`, `SettingsModal`, `ToastHost`, `Combobox`, etc.).
- **Direction:** move cross-feature/app-level code into `common/`.

### 2) Feature folder structure violations
- **`timeline/`** uses ad-hoc folders: `core/`, `canvas/`, `utils/` (plus `components/`).
  - Hashira allowed feature folders are only: `api/ db/ logic/ store/ validation/ types/ constants/ config/ utils/ resources/ mocks/ components/ server/ styles/ index.ts` (only when needed).
  - `core/` and `canvas/` are not Hashira feature folders.
  - `utils/` exists twice (`timeline/utils` and `timeline/core/...` also has pure helpers) and mixes responsibilities.
- **`events/`** is close but still not explicit Hashira shape (`data/` folder is ad-hoc; local fallback data should be mapped to an allowed folder such as `resources/` or `mocks/` depending on purpose).
- **`admin/`** contains only `components/` (ok as partial), but may need `logic/`/`validation/` as admin grows.

### 3) Store boundary violations (important)
- **Violation:** stores contain manipulation/side-effect logic.
- Examples:
  - `src/lib/ui/grid/grid.svelte.ts`: reads/writes localStorage and toggles value inside store.
  - `src/lib/ui/theme/theme.svelte.ts`: localStorage, media query subscription, DOM updates, apply logic.
  - similar pattern likely in `motion/density/toast` stores.
- **Rule:** `store/` = reactive state only. `logic/` = workflows/side-effect orchestration. `db/` = persistence. `utils/` = pure helpers.
- **Direction:** store exposes state + minimal state-set/update functions; logic (or dedicated logic modules) performs manipulation and calls store update functions.

### 4) Common/ui naming drift
- `common/ui/components/` exists (project convention) but Hashira examples use `common/components/`.
- `common/styles/` is correct.
- Need one clear convention and consistent imports (`#lib/common/...`).

### 5) Cross-feature / ownership checks (to verify during migration)
- Ensure `common/` never imports from features.
- Ensure routes stay thin.
- Ensure feature-specific logic does not live in `common/`.

## Target structure (proposed)

```text
src/lib/
  common/
    components/        (shared UI primitives + app-level shared components)
    store/             (shared reactive state only, if truly cross-feature)
    logic/             (shared orchestration only when truly cross-feature)
    styles/
    utils/
    types/
    index.ts (optional)
  timeline/
    components/
    logic/             (timeline interactions/orchestration; no DOM in pure parts where possible)
    utils/             (pure math/format/layout helpers; package-extraction friendly)
    types/
    config/
    validation/
    mocks/
    index.ts
  events/
    api/
    config/
    types/
    validation/
    utils/
    mocks/ or resources/ (for timeline.json fallback; decide one)
    index.ts
  admin/
    components/
    logic/
    validation/
    types/ (if needed)
    index.ts
  routes/ (thin)
```

Notes:
- `timeline/core` and `timeline/canvas` must be reconciled into Hashira-allowed folders. Preferred: keep pure engine code in `timeline/utils/` + `timeline/types/` (or split by folder-per-unit), and keep DOM/canvas renderer orchestration in `timeline/logic/` or a clearly named folder-per-unit under an allowed folder. This needs a small design decision before moving.
- Package-extraction goal remains, but folder names must follow Hashira conventions.

## Migration plan (small, safe steps)

### Phase 0 — Prep (no behavior change)
1. Create a branch/commit checkpoint.
2. Add/confirm import aliases and public entrypoints (`index.ts`) for touched features.
3. Move only with `git mv` where possible; update imports in same commit.

### Phase 1 — Move `ui/` into `common/` (lowest risk)
1. Move `src/lib/ui/components/*` to `src/lib/common/components/*` (or keep `common/ui/components` but make it consistent; prefer one convention).
2. Move `src/lib/ui/{theme,motion,toast,density,grid}/*.svelte.ts` to `src/lib/common/store/` (state-only files).
3. Extract side effects/manipulation into `src/lib/common/logic/` (e.g. `theme`, `motion`, `grid-persistence`, `toast` logic) and leave stores as state + simple setters.
4. Update imports (`#lib/ui/...` -> `#lib/common/...`).
5. Run `pnpm run check`.

### Phase 2 — Normalize feature internals
1. `events/`: decide `data/timeline.json` location (`resources/` or `mocks/`) and update loader.
2. `admin/`: keep components; add logic/validation only when needed.
3. Remove empty/unused folders.

### Phase 3 — Reconcile `timeline/` (careful)
1. Map `core/*` pure modules into Hashira-allowed folders (`utils/`, `types/`, `validation/` as appropriate) using folder-per-unit.
2. Map `canvas/*` renderer to an allowed location (likely `logic/` or `utils/` + folder-per-unit) with explicit naming.
3. Keep public API stable (`#lib/timeline`).
4. Run tests/check/smoke.

### Phase 4 — Store/logic boundary cleanup
1. For each store: split state vs side effects.
2. Ensure components call logic functions; logic calls store setters.
3. Add/adjust tests for extracted pure logic.

## Rules to enforce during migration
- No new ad-hoc folders outside Hashira-allowed feature folders.
- No cross-feature deep imports.
- `common/` never imports features.
- Stores hold reactive state only.
- Svelte/TS/SCSS only; tests/check pass before commit.
