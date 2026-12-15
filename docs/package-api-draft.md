# Timeline Package API Draft

Status: draft (single-package, tree-shakable)

## Package shape

- `history-of` (or final name TBD)
  - `./core` - pure TS types, scale, viewport, hit-test, layout, date/parse utils
  - `./canvas` - canvas renderer (framework-agnostic, uses core + theme tokens)
  - `./svelte` - Svelte components/wrappers (`Timeline`, controls, details, etc.)

## Core API (draft)

- Types: `TimelineData`, `PointEvent`, `EraEvent`, `ViewportState`, `TimelineTheme`
- Date/utils: `parseIsoDateTime`, `isoToTimestampMs`, `formatIso*`
- Viewport: `createViewport`, `zoom/pan/fit`, `viewportToState/stateToViewport`
- Layout/hit-test: `layoutLabels`, `hitTestTimeline`

## Canvas API (draft)

- `renderTimeline(ctx, state, data, theme)`
- accepts resolved CSS-var theme + JS overrides

## Svelte API (draft)

- `<Timeline {pointEvents} {eras} {theme} bind:viewport />`
- subcomponents optional; consumers can compose

## Theming

- CSS vars (`--timeline-*`) as default
- JS theme object overrides
- Radix Colors friendly token mapping

## Notes

- No Luxon/Temporal requirement in core; structured historical-date utils.
- Data adapters normalize external sources to `TimelineData`.
