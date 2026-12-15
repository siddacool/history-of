import type { EraEvent, PointEvent } from '#lib/events';

export type TimelineOrientation = 'horizontal' | 'vertical';

export interface TimelineLayoutMetrics {
  vertical: boolean;
  axisX: number;
  axisY: number;
  eraTop: number;
  pointAreaY: number;
  eraLeft: number;
  pointLabelX: number;
}

export interface TimelineRenderState {
  width: number;
  height: number;
  orientation: TimelineOrientation;
  layout: TimelineLayoutMetrics;
  domainMinMs: number;
  domainMaxMs: number;
  rangeMin: number;
  rangeMax: number;
  uiScale: number;
}

export interface TimelineTheme {
  background: string;
  axis: string;
  grid: string;
  tickMajor: string;
  tickMinor: string;
  tickLabel: string;
  eraFill: string;
  eraFillSelected: string;
  eraStroke: string;
  eraStrokeSelected: string;
  eraLabel: string;
  point: string;
  pointSelected: string;
  pointConnector: string;
  label: string;
  emptyText: string;
  fontFamily: string;
}

export interface VisibleRangeLabel {
  start: string;
  end: string;
}

export interface TimelineHitTarget {
  kind: 'point' | 'era';
  id: string;
}

/**
 * JSON-safe serializable viewport state.
 * `startMs`/`endMs` represent the visible domain range.
 */
export interface ViewportState {
  v: 1;
  startMs: number;
  endMs: number;
  selectedPointId: string | null;
  selectedEraId: string | null;
  search: string;
}

export type { EraEvent, PointEvent };
