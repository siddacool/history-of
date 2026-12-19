import type { TimelineUiState } from './timeline-ui.svelte';

export type TimelineHit = { kind: 'point' | 'era'; id: string } | null | undefined;

export function applyTimelineHitSelection(
  hit: TimelineHit,
  ui: TimelineUiState,
  closeCompare: () => void,
): void {
  if (hit?.kind === 'point') {
    closeCompare();
    ui.selectedPointId = hit.id;
    ui.selectedEraId = null;
    return;
  }
  if (hit?.kind === 'era') {
    closeCompare();
    ui.selectedEraId = hit.id;
    ui.selectedPointId = null;
    return;
  }
  ui.selectedPointId = null;
  ui.selectedEraId = null;
}
