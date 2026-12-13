import { describe, expect, it } from 'vitest';
import { createTimeScale, getDomainBounds, getTimelineTicks, padDomain } from './scale';

describe('createTimeScale', () => {
  it('maps time to x and back', () => {
    const scale = createTimeScale(0, 100, 0, 200);

    expect(scale.timeToX(0)).toBe(0);
    expect(scale.timeToX(50)).toBe(100);
    expect(scale.timeToX(100)).toBe(200);
    expect(scale.xToTime(100)).toBe(50);
  });

  it('handles padded range', () => {
    const scale = createTimeScale(1000, 2000, 50, 250);
    expect(scale.timeToX(1500)).toBe(150);
  });
});

describe('getTimelineTicks', () => {
  it('generates ticks within the domain', () => {
    const min = Date.parse('2000-01-01T00:00:00Z');
    const max = Date.parse('2010-01-01T00:00:00Z');
    const ticks = getTimelineTicks(min, max, 10);

    expect(ticks.length).toBeGreaterThan(0);
    expect(ticks.every((tick) => tick.ms >= min - (max - min) * 0.05)).toBe(true);
    expect(ticks.every((tick) => tick.ms <= max + 1)).toBe(true);
  });

  it('formats year ticks', () => {
    const min = Date.parse('2000-01-01T00:00:00Z');
    const max = Date.parse('2005-01-01T00:00:00Z');
    const ticks = getTimelineTicks(min, max, 5);

    expect(ticks.some((tick) => /200\d/.test(tick.label))).toBe(true);
  });
});

describe('getDomainBounds / padDomain', () => {
  it('returns bounds from timestamps', () => {
    expect(getDomainBounds([30, 10, 20])).toEqual({ minMs: 10, maxMs: 30 });
  });

  it('pads a domain', () => {
    const padded = padDomain(100, 200, 0.1);
    expect(padded.minMs).toBe(90);
    expect(padded.maxMs).toBe(210);
  });
});
