import { describe, expect, it } from 'vitest';
import {
  formatRangeLabel,
  getLayout,
  getPaddedDomain,
  getRangeForLayout,
  isVerticalMode,
} from './viewport';

describe('viewport', () => {
  it('detects vertical mode by width', () => {
    expect(isVerticalMode(500)).toBe(true);
    expect(isVerticalMode(800)).toBe(false);
  });

  it('returns horizontal layout metrics', () => {
    const layout = getLayout(1200, 600);
    expect(layout.vertical).toBe(false);
    expect(layout.axisY).toBeGreaterThan(0);
    expect(layout.pointAreaY).toBeLessThan(layout.axisY);
  });

  it('returns vertical layout metrics', () => {
    const layout = getLayout(500, 800);
    expect(layout.vertical).toBe(true);
    expect(layout.axisX).toBeGreaterThan(0);
    expect(layout.eraLeft).toBeGreaterThan(layout.axisX);
  });

  it('computes range for horizontal and vertical', () => {
    expect(getRangeForLayout(1200, 600, false)).toEqual([56, 1144]);
    expect(getRangeForLayout(500, 800, true)[0]).toBe(110);
  });

  it('computes padded domain from points and eras', () => {
    const domain = getPaddedDomain(
      [{ id: 'p1', title: 'A', date: '2000-01-01T00:00:00', createdAt: 'x', updatedAt: 'x' }],
      [
        {
          id: 'e1',
          title: 'E',
          start: '1990-01-01T00:00:00',
          end: '2010-01-01T00:00:00',
          createdAt: 'x',
          updatedAt: 'x',
        },
      ],
    );
    expect(domain.minMs).toBeLessThan(Date.parse('1990-01-01T00:00:00Z'));
    expect(domain.maxMs).toBeGreaterThan(Date.parse('2010-01-01T00:00:00Z'));
  });

  it('formats range labels including BCE', () => {
    expect(formatRangeLabel(Date.UTC(2024, 0, 1))).toBe('2024');
    expect(formatRangeLabel(Date.UTC(-500, 0, 1))).toBe('0500 BCE');
  });
});
