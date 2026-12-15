import { describe, expect, it } from 'vitest';
import { layoutEras } from './layout';

const now = '2026-12-14T00:00:00';

describe('layoutEras', () => {
  it('packs non-overlapping eras into the same lane', () => {
    const result = layoutEras([
      {
        id: 'a',
        title: 'A',
        start: '1900-01-01T00:00:00',
        end: '1910-01-01T00:00:00',
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'b',
        title: 'B',
        start: '1910-01-01T00:00:00',
        end: '1920-01-01T00:00:00',
        createdAt: now,
        updatedAt: now,
      },
    ]);

    expect(result.laneCount).toBe(1);
    expect(result.items.map((item) => item.lane)).toEqual([0, 0]);
  });

  it('puts overlapping eras into different lanes', () => {
    const result = layoutEras([
      {
        id: 'a',
        title: 'A',
        start: '1900-01-01T00:00:00',
        end: '1950-01-01T00:00:00',
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'b',
        title: 'B',
        start: '1910-01-01T00:00:00',
        end: '1930-01-01T00:00:00',
        createdAt: now,
        updatedAt: now,
      },
      {
        id: 'c',
        title: 'C',
        start: '1930-01-01T00:00:00',
        end: '1960-01-01T00:00:00',
        createdAt: now,
        updatedAt: now,
      },
    ]);

    expect(result.laneCount).toBe(2);
    expect(result.items.find((item) => item.era.id === 'a')?.lane).toBe(0);
    expect(result.items.find((item) => item.era.id === 'b')?.lane).toBe(1);
    expect(result.items.find((item) => item.era.id === 'c')?.lane).toBe(1);
  });
});
