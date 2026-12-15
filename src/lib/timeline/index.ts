export { default as Timeline } from './components/Timeline/Timeline.svelte';
export type { TimelineProps, TimelineViewportApi } from './components/Timeline/Timeline.svelte';
export type { ViewportState } from './core';
export { createViewportState, isViewportState, clampViewportToDomain } from './core';
