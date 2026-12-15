import { describe, expect, it } from 'vitest';
import { clampViewportToDomain, createViewportState, isViewportState } from './viewport-state';

describe('viewport-state', () => {
  it('creates a normalized viewport state', () => {
    const state = createViewportState({
      startMs: 200,
      endMs: 100,
      selectedPointId: 'p1',
      search: 'rome',
    });
    expect(state).toEqual({
      v: 1,
      startMs: 100,
      endMs: 200,
      selectedPointId: 'p1',
      selectedEraId: null,
      search: 'rome',
    });
  });

  it('validates viewport state shape', () => {
    expect(
      isViewportState({
        v: 1,
        startMs: 0,
        endMs: 1,
        selectedPointId: null,
        selectedEraId: null,
        search: '',
      }),
    ).toBe(true);
    expect(isViewportState({ v: 2, startMs: 0, endMs: 1 })).toBe(false);
    expect(isViewportState(null)).toBe(false);
  });

  it('clamps viewport to domain', () => {
    const state = createViewportState({ startMs: -100, endMs: 50, search: '' });
    const clamped = clampViewportToDomain(state, 0, 100);
    expect(clamped.startMs).toBe(0);
    expect(clamped.endMs).toBe(100);
  });
});
