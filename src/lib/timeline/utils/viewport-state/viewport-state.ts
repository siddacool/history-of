import type { ViewportState } from '../../types';

export function createViewportState(args: {
  startMs: number;
  endMs: number;
  selectedPointId?: string | null;
  selectedEraId?: string | null;
  search?: string;
}): ViewportState {
  const startMs = Math.min(args.startMs, args.endMs);
  const endMs = Math.max(args.startMs, args.endMs);
  return {
    v: 1,
    startMs,
    endMs,
    selectedPointId: args.selectedPointId ?? null,
    selectedEraId: args.selectedEraId ?? null,
    search: args.search ?? '',
  };
}

export function isViewportState(value: unknown): value is ViewportState {
  if (!value || typeof value !== 'object') return false;
  const v = value as Record<string, unknown>;
  return (
    v.v === 1 &&
    typeof v.startMs === 'number' &&
    Number.isFinite(v.startMs) &&
    typeof v.endMs === 'number' &&
    Number.isFinite(v.endMs) &&
    (v.selectedPointId === null || typeof v.selectedPointId === 'string') &&
    (v.selectedEraId === null || typeof v.selectedEraId === 'string') &&
    typeof v.search === 'string'
  );
}

export function clampViewportToDomain(
  state: ViewportState,
  domainMinMs: number,
  domainMaxMs: number,
): ViewportState {
  const span = Math.max(state.endMs - state.startMs, 1);
  const domainSpan = Math.max(domainMaxMs - domainMinMs, 1);
  const clampedSpan = Math.min(span, domainSpan);
  let startMs = state.startMs;
  let endMs = startMs + clampedSpan;
  if (startMs < domainMinMs) {
    startMs = domainMinMs;
    endMs = startMs + clampedSpan;
  }
  if (endMs > domainMaxMs) {
    endMs = domainMaxMs;
    startMs = endMs - clampedSpan;
  }
  return { ...state, startMs, endMs };
}
