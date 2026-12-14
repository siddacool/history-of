# history-of-v1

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
