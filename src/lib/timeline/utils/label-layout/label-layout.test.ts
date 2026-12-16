import { describe, expect, it } from 'vitest';
import { layoutHorizontalPointLabels } from './label-layout';

describe('layoutHorizontalPointLabels', () => {
  it('places non-overlapping labels in same lane', () => {
    const result = layoutHorizontalPointLabels({
      items: [
        { id: 'a', x: 100, label: 'A' },
        { id: 'b', x: 200, label: 'B' },
      ],
      getId: (i) => i.id,
      getPosition: (i) => i.x,
      getLabel: (i) => i.label,
      measureText: (label) => label.length * 8,
      fontHeight: 12,
    });
    expect(result.items.every((i) => !i.hidden)).toBe(true);
    expect(result.items.map((i) => i.lane)).toEqual([0, 0]);
  });

  it('stacks overlapping labels into lanes', () => {
    const result = layoutHorizontalPointLabels({
      items: [
        { id: 'a', x: 100, label: 'Long label A' },
        { id: 'b', x: 120, label: 'Long label B' },
      ],
      getId: (i) => i.id,
      getPosition: (i) => i.x,
      getLabel: (i) => i.label,
      measureText: (label) => label.length * 8,
      fontHeight: 12,
    });
    const a = result.items.find((i) => (i.item as { id: string }).id === 'a');
    const b = result.items.find((i) => (i.item as { id: string }).id === 'b');
    expect(a?.hidden).toBe(false);
    expect(b?.hidden).toBe(false);
    expect(a?.lane).not.toBe(b?.lane);
  });
});
