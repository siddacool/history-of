import { DateTime } from 'luxon';

export interface TimeScale {
  domainMinMs: number;
  domainMaxMs: number;
  rangeMinPx: number;
  rangeMaxPx: number;
  /** Maps a timestamp (ms) to an x pixel coordinate. */
  timeToX: (ms: number) => number;
  /** Maps an x pixel coordinate to a timestamp (ms). */
  xToTime: (x: number) => number;
}

export interface TimelineTick {
  ms: number;
  label: string;
  /** Major ticks are labeled more prominently (year/month/day boundaries). */
  major: boolean;
}

const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

interface TickStep {
  /** Approximate step size in ms (used for selection). */
  ms: number;
  unit: 'year' | 'month' | 'day' | 'hour' | 'minute' | 'second';
  count: number;
}

const TICK_STEPS: TickStep[] = [
  { ms: 2000 * 365.25 * DAY, unit: 'year', count: 2000 },
  { ms: 1000 * 365.25 * DAY, unit: 'year', count: 1000 },
  { ms: 500 * 365.25 * DAY, unit: 'year', count: 500 },
  { ms: 200 * 365.25 * DAY, unit: 'year', count: 200 },
  { ms: 100 * 365.25 * DAY, unit: 'year', count: 100 },
  { ms: 50 * 365.25 * DAY, unit: 'year', count: 50 },
  { ms: 20 * 365.25 * DAY, unit: 'year', count: 20 },
  { ms: 10 * 365.25 * DAY, unit: 'year', count: 10 },
  { ms: 5 * 365.25 * DAY, unit: 'year', count: 5 },
  { ms: 2 * 365.25 * DAY, unit: 'year', count: 2 },
  { ms: 365.25 * DAY, unit: 'year', count: 1 },
  { ms: 90 * DAY, unit: 'month', count: 3 },
  { ms: 30 * DAY, unit: 'month', count: 1 },
  { ms: 7 * DAY, unit: 'day', count: 7 },
  { ms: 2 * DAY, unit: 'day', count: 2 },
  { ms: DAY, unit: 'day', count: 1 },
  { ms: 12 * HOUR, unit: 'hour', count: 12 },
  { ms: 6 * HOUR, unit: 'hour', count: 6 },
  { ms: 3 * HOUR, unit: 'hour', count: 3 },
  { ms: HOUR, unit: 'hour', count: 1 },
  { ms: 30 * MINUTE, unit: 'minute', count: 30 },
  { ms: 10 * MINUTE, unit: 'minute', count: 10 },
  { ms: 5 * MINUTE, unit: 'minute', count: 5 },
  { ms: MINUTE, unit: 'minute', count: 1 },
  { ms: 30 * SECOND, unit: 'second', count: 30 },
  { ms: 10 * SECOND, unit: 'second', count: 10 },
  { ms: 5 * SECOND, unit: 'second', count: 5 },
  { ms: SECOND, unit: 'second', count: 1 },
];

/**
 * Creates a linear time scale mapping timestamps to horizontal pixels.
 */
export function createTimeScale(
  domainMinMs: number,
  domainMaxMs: number,
  rangeMinPx: number,
  rangeMaxPx: number,
): TimeScale {
  const domainSpan = Math.max(domainMaxMs - domainMinMs, 1);
  const rangeSpan = rangeMaxPx - rangeMinPx;

  return {
    domainMinMs,
    domainMaxMs,
    rangeMinPx,
    rangeMaxPx,
    timeToX(ms: number): number {
      return rangeMinPx + ((ms - domainMinMs) / domainSpan) * rangeSpan;
    },
    xToTime(x: number): number {
      return domainMinMs + ((x - rangeMinPx) / rangeSpan) * domainSpan;
    },
  };
}

/**
 * Generates "nice" timeline ticks for a visible time range.
 */
export function getTimelineTicks(
  domainMinMs: number,
  domainMaxMs: number,
  targetCount = 10,
): TimelineTick[] {
  const span = Math.max(domainMaxMs - domainMinMs, 1);
  const step = pickTickStep(span, targetCount);
  const start = alignToStep(domainMinMs, step);
  const endMs = domainMaxMs;

  const ticks: TimelineTick[] = [];
  let cursor = start;
  // Guard against infinite loops.
  let guard = 0;

  while (cursor.toMillis() <= endMs + 1 && guard < 500) {
    const ms = cursor.toMillis();
    if (ms >= domainMinMs - span * 0.05) {
      ticks.push({
        ms,
        label: formatTick(cursor, step),
        major: isMajorTick(cursor, step),
      });
    }
    cursor = advanceByStep(cursor, step);
    guard += 1;
  }

  return ticks;
}

function pickTickStep(spanMs: number, targetCount: number): TickStep {
  const target = spanMs / Math.max(targetCount, 1);
  let best = TICK_STEPS[TICK_STEPS.length - 1];

  for (const step of TICK_STEPS) {
    best = step;
    if (step.ms <= target) {
      break;
    }
  }

  return best;
}

function alignToStep(ms: number, step: TickStep): DateTime {
  const dt = DateTime.fromMillis(ms);

  if (step.unit === 'year') {
    const year = Math.floor(dt.year / step.count) * step.count;
    return DateTime.fromObject({
      year,
      month: 1,
      day: 1,
      hour: 0,
      minute: 0,
      second: 0,
      millisecond: 0,
    });
  }

  if (step.unit === 'month') {
    const monthIndex = dt.month - 1; // 0-based
    const aligned = Math.floor(monthIndex / step.count) * step.count;
    return DateTime.fromObject({
      year: dt.year,
      month: aligned + 1,
      day: 1,
      hour: 0,
      minute: 0,
      second: 0,
      millisecond: 0,
    });
  }

  if (step.unit === 'day') {
    const day = Math.floor((dt.day - 1) / step.count) * step.count + 1;
    return DateTime.fromObject({
      year: dt.year,
      month: dt.month,
      day,
      hour: 0,
      minute: 0,
      second: 0,
      millisecond: 0,
    });
  }

  if (step.unit === 'hour') {
    const hour = Math.floor(dt.hour / step.count) * step.count;
    return dt.set({ hour, minute: 0, second: 0, millisecond: 0 });
  }

  if (step.unit === 'minute') {
    const minute = Math.floor(dt.minute / step.count) * step.count;
    return dt.set({ minute, second: 0, millisecond: 0 });
  }

  const second = Math.floor(dt.second / step.count) * step.count;
  return dt.set({ second, millisecond: 0 });
}

function advanceByStep(dt: DateTime, step: TickStep): DateTime {
  switch (step.unit) {
    case 'year':
      return dt.plus({ years: step.count });
    case 'month':
      return dt.plus({ months: step.count });
    case 'day':
      return dt.plus({ days: step.count });
    case 'hour':
      return dt.plus({ hours: step.count });
    case 'minute':
      return dt.plus({ minutes: step.count });
    case 'second':
      return dt.plus({ seconds: step.count });
  }
}

function formatTick(dt: DateTime, step: TickStep): string {
  switch (step.unit) {
    case 'year':
      return dt.year <= 0 ? `${Math.abs(dt.year - 1)} BC` : String(dt.year);
    case 'month':
      return dt.toFormat('LLL yyyy');
    case 'day':
      return dt.toFormat('dd LLL yy');
    case 'hour':
      return dt.toFormat('dd LLL HH:mm');
    case 'minute':
      return dt.toFormat('dd LLL HH:mm');
    case 'second':
      return dt.toFormat('HH:mm:ss');
  }
}

function isMajorTick(dt: DateTime, step: TickStep): boolean {
  switch (step.unit) {
    case 'year':
      return dt.year % 100 === 0 || step.count >= 10;
    case 'month':
      return dt.month === 1;
    case 'day':
      return dt.day === 1;
    case 'hour':
      return dt.hour === 0;
    case 'minute':
      return dt.minute === 0;
    case 'second':
      return dt.second === 0;
  }
}

/**
 * Computes the min/max domain from event timestamps.
 */
export function getDomainBounds(timestampsMs: number[]): { minMs: number; maxMs: number } {
  if (timestampsMs.length === 0) {
    const now = Date.now();
    return { minMs: now - DAY * 365, maxMs: now };
  }

  let minMs = timestampsMs[0];
  let maxMs = timestampsMs[0];

  for (const value of timestampsMs) {
    if (value < minMs) minMs = value;
    if (value > maxMs) maxMs = value;
  }

  if (minMs === maxMs) {
    return { minMs: minMs - DAY, maxMs: maxMs + DAY };
  }

  return { minMs, maxMs };
}

/**
 * Adds padding to a domain range.
 */
export function padDomain(
  minMs: number,
  maxMs: number,
  ratio = 0.08,
): { minMs: number; maxMs: number } {
  const span = Math.max(maxMs - minMs, 1);
  const pad = span * ratio;
  return { minMs: minMs - pad, maxMs: maxMs + pad };
}


