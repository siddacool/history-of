import { describe, expect, it } from 'vitest';
import { hitTestTimeline } from './hit-test';
import { getLayout } from '../viewport';

const point = {
  id: 'p1',
  title: 'Moon Landing',
  date: '1969-07-20T00:00:00',
  createdAt: 'x',
  updatedAt: 'x',
};

const era = {
  id: 'e1',
  title: 'Cold War',
  start: '1947-01-01T00:00:00',
  end: '1991-01-01T00:00:00',
  createdAt: 'x',
  updatedAt: 'x',
};

describe('hitTestTimeline', () => {
  it('hits a point in horizontal mode', () => {
    const layout = getLayout(1200, 600);
    const domainMinMs = Date.parse('1900-01-01T00:00:00Z');
    const domainMaxMs = Date.parse('2000-01-01T00:00:00Z');
    const rangeMin = 56;
    const rangeMax = 1144;
    const x =
      rangeMin +
      ((Date.parse(point.date) - domainMinMs) / (domainMaxMs - domainMinMs)) *
        (rangeMax - rangeMin);
    const hit = hitTestTimeline({
      x,
      y: layout.pointAreaY,
      layout,
      pointEvents: [point],
      eras: [era],
      domainMinMs,
      domainMaxMs,
      rangeMin,
      rangeMax,
    });
    expect(hit).toEqual({ kind: 'point', id: 'p1' });
  });

  it('hits an era in horizontal mode', () => {
    const layout = getLayout(1200, 600);
    const domainMinMs = Date.parse('1900-01-01T00:00:00Z');
    const domainMaxMs = Date.parse('2000-01-01T00:00:00Z');
    const rangeMin = 56;
    const rangeMax = 1144;
    const x =
      rangeMin +
      ((Date.parse('1960-01-01T00:00:00Z') - domainMinMs) / (domainMaxMs - domainMinMs)) *
        (rangeMax - rangeMin);
    const y = layout.eraTop + 10;
    const hit = hitTestTimeline({
      x,
      y,
      layout,
      pointEvents: [],
      eras: [era],
      domainMinMs,
      domainMaxMs,
      rangeMin,
      rangeMax,
    });
    expect(hit).toEqual({ kind: 'era', id: 'e1' });
  });

  it('returns null when nothing hit', () => {
    const layout = getLayout(1200, 600);
    const hit = hitTestTimeline({
      x: 10,
      y: 10,
      layout,
      pointEvents: [point],
      eras: [era],
      domainMinMs: Date.parse('1900-01-01T00:00:00Z'),
      domainMaxMs: Date.parse('2000-01-01T00:00:00Z'),
      rangeMin: 56,
      rangeMax: 1144,
    });
    expect(hit).toBeNull();
  });
});
