# history-of-v1

## 0.3.5

### Patch Changes

- 7ae17b9: Rework admin panel UI with tokenized surfaces/borders, a proper sidebar shell, and cleaner table/editor layouts.

## 0.3.4

### Patch Changes

- c113168: Extract admin undo/redo history into a dedicated helper module.
- 5400522: Extract admin import merge logic into a pure helper.
- c276918: Add admin panel orchestration controller module (prep for wiring into AdminPanel).
- 673f081: Refactor admin panel by extracting connection modal and IO/format helpers into focused modules.
- 58c48e3: Split admin panel further by extracting settings modal and selection helpers.

## 0.3.3

### Patch Changes

- 18ca725: Remove density system and set base font size to 15px.
- 60e88d8: Add UI token foundation (spacing/z-index/radii/typography/control-size/intent color tokens) and fix package.json BOM.
- 3685f82: Refactor Button/IconButton/ButtonGroup to token-driven intent/variant/size API with Bits UI and add Storybook matrices.
- d734085: Add form UI primitives (Field/Input/Textarea/Checkbox/RadioGroup) and token-reconcile SearchInput/Switch.
- 62ba366: Token-reconcile overlay/selection primitives (Modal, Select, Tooltip, Segmented, Separator, SidePanel, Slider).
- 3a37f83: Add Dialog/Popover/DropdownMenu/Tabs UI wrappers using Bits UI and semantic tokens.
- 567285c: Add core UI feedback/display primitives (Badge, Alert, Spinner, Kbd, Card, EmptyState, Progress, Meter) and a basic Table wrapper.
- 9dbdb28: Add Skeleton UI primitive.
- 125bf4b: Clean unused admin CSS selectors and start timeline UI migration with shared Kbd.
- 93f974e: Start admin UI migration by switching toolbar filters/search to shared primitives and tokenizing tabs.
- 69cb6fc: Use shared Badge in admin points/eras tables for change and flag labels.
- 7ec3fd6: Migrate DateTimeField to shared Input/Select primitives.
- c4273bb: Migrate EventDialog form controls to shared Input/Textarea/Checkbox/Badge primitives.
- 23bdc9b: Use shared Kbd in TimelineCommandPalette and clean unused style.
- 750bacc: Use shared Meter in timeline compare panel for years-ago and gap bars.
- 188ee07: Use shared Slider in TimelineScrubber.
- 65672df: Tokenize ToastHost styles with semantic z-index and spacing tokens.
- 4dbbefe: Expand /ui-showcase with table/meter example and noindex meta.
- 8053394: Add initial /ui-showcase route with token and component reference sections.
- bf098e0: Fix lint errors and wire admin toolbar filters/sort in AdminPanel.

## 0.3.2

### Patch Changes

- Make admin create/edit routes full separate pages (no split list+editor), with route-driven editor state and unsaved-change navigation guard.
- Remove the display density (compact/normal) control from the admin panel.

## 0.3.1

### Patch Changes

- a12f75f: Add timeline command palette search (Ctrl/Cmd+K or /) replacing the inline search bar and list popover; shows grouped eras/events and jumps to selection.
- c50a790: Refactor shared UI structure to follow Hashira boundaries (Phase 1): moved top-level `ui/` into `common/components`, split app stores into state-only `common/store/*` and side-effect logic in `common/logic/*` (theme, motion, grid, density, toast), and updated imports.
- 41f167b: Complete Hashira structure audit migration: move timeline engine from ad-hoc `core/`/`canvas/` folders into Hashira-allowed `types/`, `utils/`, and `logic/canvas/`; move events fallback data to `resources/`.
- 0a26207: Move mobile fit control into the top controls and expand search on focus; speed up lint scripts by targeting src.

## 0.3.0

### Minor Changes

- 984ae3b: Add bulk select and bulk delete actions to the admin tables.
- d25aa1e: Add admin draft autosave/restore and unsaved-changes warning.
- 36b51eb: Add admin JSON/CSV export and validated JSON import with undo-safe confirmation.
- 16653ac: Add inline title quick-edit for admin event and era rows.
- 34d0481: Add admin settings modal (theme/motion), admin link from timeline, and clearable search inputs.
- 497190d: Add basic undo/redo history for admin timeline edits.
- ec24512: Add basic admin form validation and local draft autosave/restore.
- 31689b6: Add admin validation issue summary and block saving invalid timeline data.
- 2cb33e3: Add bookmarks-only filter toggle for the timeline view.
- 552c5dc: Add local bookmarks for timeline events/eras from the details panel.
- 6ecad05: Add basic timeline breadcrumbs with an All time jump action.
- ace035d: Add canvas accessibility baseline: focusable timeline, keyboard selection navigation, live selection announcements, and reduced-motion guard.
- d5f99a3: Add basic horizontal point clustering for dense zoom levels.
- f0fdb53: Create a shared common UI library (Button/IconButton/Icon/Slider/SidePanel/Modal) and migrate timeline/admin to use it.
- f14b93b: Add basic compare mode with a pinned selection ghost marker.
- f8d96df: Add system/light/dark theme support with CSS tokens, canvas theme reading from CSS variables, settings control, and no-flash initialization.
- 1bfda08: Add a basic embeddable timeline route at /embed.
- f6fb4ae: Add optional era colors (admin field + canvas rendering) and a small timeline legend.
- b4259e5: Add era visibility toggles from the timeline legend.
- 156fda7: Add fit-to-selection action in details panel; fit already follows filtered results.
- 82323b9: Move timeline controls into a floating overlay layout with side details panel and shared UI buttons.
- 6f90341: Add basic focus-era mode (focus selected era and dim non-focused timeline content).
- b9d2197: Replace local bookmarks with important/start event flags in schema, admin, and timeline details.
- 375ba0c: Add jump-to-date control and auto-select first matching timeline item during search.
- 470875e: Stack timeline point labels into collision-free lanes (horizontal rows / vertical columns) using pure layout helpers.
- 8315181: Add an accessible timeline list companion view with selection sync (initial pass).
- b594355: Add a basic timeline minimap overview with draggable viewport window.
- eec1773: Add a motion preference setting (system/reduce/full) alongside existing density controls.
- 897f689: Add PNG export for the current timeline canvas view.
- 57b122b: Add lightweight hover tooltip preview for timeline events and eras.
- 3e39b7b: Adopt Radix Colors (Sand/Tomato/Amber) via package imports with P3 gamut support and semantic token aliases.
- 28d9211: Replace Luxon with pure structured date utilities/adapters and remove the Luxon dependency from timeline core utilities.
- 341122b: Add optional URL field for events/eras and show it in details, admin, and exports.
- d6ce2b6: Add timeline JSON schema versioning with validation and normalized exports.
- 94c8f68: Add a basic timeline scrubber companion control synced to the viewport.
- 91225d7: Add basic search suggestions with jump-to-selection behavior.
- 05eb0c8: Add subtle pulsing selection animation for timeline points (respects reduced motion).
- 9709a43: Add basic shareable read-only view links by encoding timeline viewport state in the URL.
- 150f7c1: Add basic smooth viewport transitions for fit/jump actions with reduced-motion support.
- 05ae62c: Add basic tags support for timeline events and eras (schema, admin, search, details, export).
- c135aa1: Improve timeline interactions and details card (selection prominence, cursor, mutual list/details, next/prev, date formatting, chip colors).
- 539940d: Add reusable Bits UI Button/IconButton components and start applying full-screen drawer/overlay timeline layout.
- 005b081: Polish timeline/admin UI with reference-aligned shared components (tabs, switch, tooltip, grouped controls, settings modal, details/list/status surfaces).
- 3021e39: Improve timeline search panel, add grouped controls, and add icon role tokens.

### Patch Changes

- e18a04b: Move admin button before zoom controls in timeline toolbar.
- 664b71a: Extract admin eras table into a dedicated component and clean up moved admin table styles.
- 980b264: Extract admin points table into a dedicated component as part of admin panel decomposition.
- 0e8980b: Extract admin tabs into a dedicated component as part of admin panel decomposition.
- c2056c3: Extract admin toolbar into a dedicated component as part of admin panel decomposition.
- e5def61: Anchor timeline point markers on the axis with connectors to labels, and stabilize label layout to prevent jumps when selecting events.
- ffe23f6: Restore hover and active feedback for floating timeline control buttons.
- bb6332e: Migrate remaining native button to shared Button component.
- 4386057: Roll shared Button component into admin tables and dialog actions.
- f79de8e: Add GitHub Actions CI workflow for check, lint, and test.
- 0def258: Align event/era colors and selection styling (teal events, amber eras, orange selection).
- 25ad1ca: Combine minimap and scrubber into one compact timeline overview control.
- 0dcb610: Use shared IconButton components in timeline controls.
- ff493ce: Reorganize timeline core modules into folder-per-unit structure (module file + test colocated).
- 0a07460: Add unit tests for pure timeline core modules (viewport math, hit-testing, and viewport state serialization/restore).
- be6db38: Modernize timeline CSS primitives (container queries, logical properties, text-wrap).
- 9d813ef: Align details card bottom spacing with floating list controls.
- 910021a: Make details navigation buttons the same size as the close button.
- b4fb379: Add a clear no-results state with a quick clear-search action when timeline filters return no matches.
- 0c1dbf2: Use green for era markers and chips.
- 4e66d36: Use green for event markers for better scanability in light and dark themes.
- 149c24e: Use orange event chips with a lighter orange for unselected event dots.
- f7d2b14: Define **APP_VERSION** in Vite config to avoid runtime reference errors.
- 59e0581: Fix timeline floating controls, search clear button, and overview scrubber layout.
- 61583b5: Use important/bookmark admin flags (replace startEvent) and fix era click hit-testing.
- 9aa10c6: Render important and start-event markers on timeline points.
- 8ede14f: Add zoom-based label priority/declutter so fewer labels show at low zoom and more appear as zoom increases.
- 187ef84: Allow label stacking at zoomed-out levels and avoid overlapping forced-placement for priority labels.
- e4247bb: Lighten timeline grid line color.
- b006352: Fix test/lint hygiene: use a clean `vitest run` test script, apply repo formatting pass, and resolve lint errors.
- 11fd15a: Polish timeline list view styling for the floating overlay panel.
- 201f8be: Use a bits-ui Popover for the timeline events/eras list panel.
- fc89546: Adopt Lucide-style icons in the shared icon component.
- ca5c810: Adjust mobile timeline details and floating fit button spacing/z-index/safe-area so both remain usable.
- 50bed44: Move the mobile floating Fit button up so it sits above the timeline status bar.
- ce3222e: Standardize modal header with Separator and fix theme tabs wrapping.
- 63d3537: Standardize modal close buttons and header separators across dialogs.
- 2a39aee: Lighten modal overlays and timeline grid lines.
- 7a45a09: Add draft package API/boundary documentation for the future timeline package.
- 484681b: Use purple for events and adjust selected text/border styling.
- 34b98ca: Tighten semantic color tokens to Radix scale steps and use Radix alpha colors for overlays/shadows/grid.
- c998072: Remove broken timeline overview scrubber from the timeline view.
- 901b79d: Remove duplicate timeline range bar and keep a single status bar.
- 23d80ce: Remove overlapping timeline legend overlay.
- b247de8: Use consistent event/era colors in search suggestion markers.
- 0dfce74: Use a reusable Segmented control with orange active state for theme/motion, make the timeline list panel a narrower right-aligned panel, and add shortcuts to Settings.
- 3a21d2d: Fix selection colors, details nav controls, and search keyboard navigation.
- fcc669d: Add semantic success/warning/danger color tokens using Radix scales and apply to toasts/admin actions.
- 150bafa: Fix settings modal layout (aligned header/close, spacing after separator) and add a gridlines toggle in Settings.
- a5a56fa: Add a basic Playwright smoke test script for timeline and admin routes.
- 9c2a4b1: Split the timeline into package-ready engine modules (pure core math/layout/viewport/hit-test, canvas renderer, and a thin Svelte wrapper) with no behavior change.
- a75f6d7: Remove the default timeline selection hint from the status bar to prevent layout shift; show selection label only when an item is selected.
- be6db38: Stabilize timeline status bar layout (dynamic left, stable counts right, no title shift).
- ab713ad: Add timeline Storybook state matrix stories and reusable timeline fixture datasets (dense overlap, ancient/BCE, deep-time placeholder).
- aee4785: Mark completed timeline tasks as done in TASKS.
- 9ae76be: Update task statuses for completed basic performance and date-input items.
- dace23b: Fix dark theme issues: remove extra presets, adjust dark colors, fix hover/shadow styling, and improve controls pointer-events.
- 02ae7e7: Add sepia and high-contrast theme presets using the existing theme token system.
- 91c0039: Fix theme issues: full-height gridlines, Radix Sand-inspired light/dark tokens, and remove leftover hardcoded colors causing dark-mode contrast problems.
- 8f220c2: Group timeline subcomponents under the Timeline component folder for better cohesion.
- fd75a7d: Clean up timeline interactions: single resize path, guarded keyboard shortcuts when dialogs are open, Escape clears selection, and reduced redundant redraws.
- 774c36b: Increase default UI size, hide minimap/scrubber on small screens, and switch scrubber to a Bits UI slider.
- 8d3b051: Add reusable bits-ui wrappers (Modal, Combobox) with stories and migrate the settings dialog to the shared Modal component.
- d4c748c: Make timeline controls wrap cleanly at medium widths and darken faint modal metadata labels for readability.
- e4b24d0: Verified timeline UI text/encoding (settings/details close buttons and era separator) is correct in source; no code change required.
- 75b04a8: Anchor vertical timeline point markers on the axis with connectors to labels for mobile/vertical layout consistency.
- 6649c4f: Add vertical-mode parity for clustering, focus dimming, and compare ghost markers.
- b8998c2: Add a serializable JSON-safe `ViewportState` model and get/set viewport API for the timeline (foundation for share links, minimap, and package consumers).

## 0.2.1

### Patch Changes

- Fix mobile/resize timeline behavior, zoom controls, keyboard shortcuts, and vertical timeline label/layout issues.

## 0.2.0

### Minor Changes

- bd7eef7: Redesign admin panel with searchable virtualized tables, tabs for events/eras, create/edit dialog, delete actions, and createdAt/updatedAt sorting.
- af0a4fd: Polish timeline/admin UI, add display density and settings modal, improve timeline controls/search, and add vertical timeline mode on mobile.

## 0.1.0

### Minor Changes

- 55ab2b2: Add Stage 3 online data source support: configurable timeline source (local/remote/GitHub), runtime API loading for the public timeline, and GitHub Contents API save flow in admin using a device-stored PAT.

### Patch Changes

- 608adc4: Polish timeline/admin UX: Raleway font, no-scroll timeline layout, structured ancient-date editor in admin, split timeline details component, and add Storybook stories/mocks.
- c3bcf19: Add Stage 1A timeline event foundation: event types, ISO/display date parse-format helpers (Luxon), timeline validation, and sample `timeline.json` data.
- 75c777f: Add Stage 1B canvas timeline view: time scale/tick utilities, era lane layout, Timeline canvas component, and home page rendering from `timeline.json`.
- 98a0aee: Add Stage 1C timeline interaction: d3-zoom drag/pan, wheel/pinch zoom, and zoom controls.
- d3e2269: Add Stage 1D timeline selection and details panel with basic style polish.
- 8bb90d2: Add minimal local `/admin` timeline editor with dev-only save endpoint writing to `timeline.json`.
