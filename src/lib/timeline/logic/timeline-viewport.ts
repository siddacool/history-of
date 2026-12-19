import { zoomIdentity, type ZoomTransform } from 'd3-zoom';
import type { ScaleTime } from 'd3-scale';
import { clampViewportToDomain, createViewportState, PADDING_X, VERTICAL_TOP } from '../utils';
import type { ViewportState } from '../types';

export function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}

export function computeScrubValue(
  domainMinMs: number,
  domainMaxMs: number,
  startMs: number,
  endMs: number,
): number {
  const center = (startMs + endMs) / 2;
  const span = Math.max(domainMaxMs - domainMinMs, 1);
  return Math.round(((center - domainMinMs) / span) * 1000);
}

export function scrubToRange(
  domainMinMs: number,
  domainMaxMs: number,
  value: number,
  currentStartMs: number,
  currentEndMs: number,
): { startMs: number; endMs: number } {
  const span = Math.max(domainMaxMs - domainMinMs, 1);
  const center = domainMinMs + (value / 1000) * span;
  const half = Math.max((currentEndMs - currentStartMs) / 2, span / 2000);
  return { startMs: center - half, endMs: center + half };
}

export function computePointFitRange(
  ms: number,
  domainSpan: number,
): { startMs: number; endMs: number } {
  const pad = Math.max(domainSpan / 200, 1);
  return { startMs: ms - pad, endMs: ms + pad };
}

export function computeEraFitRange(
  startMs: number,
  endMs: number,
  domainSpan: number,
): { startMs: number; endMs: number } {
  const pad = Math.max((endMs - startMs) * 0.15, domainSpan / 200, 1);
  return { startMs: startMs - pad, endMs: endMs + pad };
}

export function computeBoundsFitRange(
  minMs: number,
  maxMs: number,
  domainSpan: number,
): { startMs: number; endMs: number } {
  if (minMs === maxMs) {
    const pad = Math.max(domainSpan / 200, 1);
    return { startMs: minMs - pad, endMs: maxMs + pad };
  }
  const pad = Math.max((maxMs - minMs) * 0.15, domainSpan / 200, 1);
  return { startMs: minMs - pad, endMs: maxMs + pad };
}

export function viewportStateFromTransform(params: {
  transform: ZoomTransform;
  baseScale: ScaleTime<number, number>;
  vertical: boolean;
  selectedPointId: string | null;
  selectedEraId: string | null;
  search: string;
}): ViewportState {
  const { transform, baseScale, vertical, selectedPointId, selectedEraId, search } = params;
  const z = vertical ? transform.rescaleY(baseScale) : transform.rescaleX(baseScale);
  const [d0, d1] = z.domain();
  return createViewportState({
    startMs: d0.getTime(),
    endMs: d1.getTime(),
    selectedPointId,
    selectedEraId,
    search,
  });
}

export function transformForViewportState(params: {
  state: ViewportState;
  baseScale: ScaleTime<number, number>;
  fullMinMs: number;
  fullMaxMs: number;
  vertical: boolean;
}): { transform: ZoomTransform; nextState: ViewportState } {
  const { state, baseScale, fullMinMs, fullMaxMs, vertical } = params;
  const next = clampViewportToDomain(state, fullMinMs, fullMaxMs);
  const span = Math.max(next.endMs - next.startMs, 1);
  const fullSpan = Math.max(fullMaxMs - fullMinMs, 1);
  const k = fullSpan / span;
  if (vertical) {
    const y0 = baseScale(new Date(next.startMs));
    const ty = VERTICAL_TOP - y0 * k;
    return { transform: zoomIdentity.translate(0, ty).scale(k), nextState: next };
  }
  const x0 = baseScale(new Date(next.startMs));
  const tx = PADDING_X - x0 * k;
  return { transform: zoomIdentity.translate(tx, 0).scale(k), nextState: next };
}
