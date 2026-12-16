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
  let guard = 0;

  while (cursor <= endMs + 1 && guard < 500) {
    const ms = cursor;
    if (ms >= domainMinMs - span * 0.05) {
      ticks.push({
        ms,
        label: formatTick(ms, step),
        major: isMajorTick(ms, step),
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

function alignToStep(ms: number, step: TickStep): number {
  const d = utcParts(ms);
  if (step.unit === 'year') {
    const year = Math.floor(d.year / step.count) * step.count;
    return utcMs(year, 1, 1, 0, 0, 0);
  }
  if (step.unit === 'month') {
    const monthIndex = d.month - 1;
    const aligned = Math.floor(monthIndex / step.count) * step.count;
    return utcMs(d.year, aligned + 1, 1, 0, 0, 0);
  }
  if (step.unit === 'day') {
    const day = Math.floor((d.day - 1) / step.count) * step.count + 1;
    return utcMs(d.year, d.month, day, 0, 0, 0);
  }
  if (step.unit === 'hour') {
    const hour = Math.floor(d.hour / step.count) * step.count;
    return utcMs(d.year, d.month, d.day, hour, 0, 0);
  }
  if (step.unit === 'minute') {
    const minute = Math.floor(d.minute / step.count) * step.count;
    return utcMs(d.year, d.month, d.day, d.hour, minute, 0);
  }
  const second = Math.floor(d.second / step.count) * step.count;
  return utcMs(d.year, d.month, d.day, d.hour, d.minute, second);
}

function advanceByStep(ms: number, step: TickStep): number {
  const d = utcParts(ms);
  switch (step.unit) {
    case 'year':
      return utcMs(d.year + step.count, d.month, d.day, d.hour, d.minute, d.second);
    case 'month': {
      const total = d.year * 12 + (d.month - 1) + step.count;
      const year = Math.floor(total / 12);
      const month = (((total % 12) + 12) % 12) + 1;
      return utcMs(
        year,
        month,
        Math.min(d.day, daysInMonth(year, month)),
        d.hour,
        d.minute,
        d.second,
      );
    }
    case 'day':
      return ms + step.count * DAY;
    case 'hour':
      return ms + step.count * HOUR;
    case 'minute':
      return ms + step.count * MINUTE;
    case 'second':
      return ms + step.count * SECOND;
  }
}

function formatTick(ms: number, step: TickStep): string {
  const d = utcParts(ms);
  const monthNames = [
    'Jan',
    'Feb',
    'Mar',
    'Apr',
    'May',
    'Jun',
    'Jul',
    'Aug',
    'Sep',
    'Oct',
    'Nov',
    'Dec',
  ];
  const mon = monthNames[d.month - 1] ?? 'Jan';
  const yr = formatYear(d.year);
  switch (step.unit) {
    case 'year':
      return yr;
    case 'month':
      return `${mon} ${yr}`;
    case 'day':
      return `${pad2(d.day)} ${mon} ${String(Math.abs(d.year % 100)).padStart(2, '0')}`;
    case 'hour':
    case 'minute':
      return `${pad2(d.day)} ${mon} ${pad2(d.hour)}:${pad2(d.minute)}`;
    case 'second':
      return `${pad2(d.hour)}:${pad2(d.minute)}:${pad2(d.second)}`;
  }
}

function formatYear(year: number): string {
  if (year <= 0) return `${Math.abs(year - 1)} BC`;
  return String(year);
}

function isMajorTick(ms: number, step: TickStep): boolean {
  const d = utcParts(ms);
  switch (step.unit) {
    case 'year':
      return d.year % 100 === 0 || step.count >= 10;
    case 'month':
      return d.month === 1;
    case 'day':
      return d.day === 1;
    case 'hour':
      return d.hour === 0;
    case 'minute':
      return d.minute === 0;
    case 'second':
      return d.second === 0;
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

function pad2(n: number): string {
  return String(Math.abs(n)).padStart(2, '0');
}

function daysInMonth(year: number, month: number): number {
  if (month === 2) return isLeapYear(year) ? 29 : 28;
  if ([4, 6, 9, 11].includes(month)) return 30;
  return 31;
}

function isLeapYear(year: number): boolean {
  if (year % 400 === 0) return true;
  if (year % 100 === 0) return false;
  return year % 4 === 0;
}

function utcMs(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
  second: number,
): number {
  if (year >= 100 && year <= 9999) {
    return Date.UTC(year, month - 1, day, hour, minute, second);
  }
  const days = daysSinceEpoch(year, month, day);
  return days * 86400000 + hour * 3600000 + minute * 60000 + second * 1000;
}

function utcParts(ms: number): {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
} {
  // For normal range, use Date UTC getters
  if (ms >= Date.UTC(100, 0, 1) && ms <= Date.UTC(9999, 11, 31, 23, 59, 59)) {
    const d = new Date(ms);
    return {
      year: d.getUTCFullYear(),
      month: d.getUTCMonth() + 1,
      day: d.getUTCDate(),
      hour: d.getUTCHours(),
      minute: d.getUTCMinutes(),
      second: d.getUTCSeconds(),
    };
  }
  return civilFromDays(Math.floor(ms / 86400000), ms);
}

function civilFromDays(
  days: number,
  ms: number,
): { year: number; month: number; day: number; hour: number; minute: number; second: number } {
  // Algorithm from Howard Hinnant (civil_from_days)
  const z = days + 719468;
  const era = Math.floor((z >= 0 ? z : z - 146096) / 146097);
  const doe = z - era * 146097;
  const yoe = Math.floor(
    (doe - Math.floor(doe / 1460) + Math.floor(doe / 36524) - Math.floor(doe / 146096)) / 365,
  );
  let year = yoe + era * 400;
  const doy = doe - (365 * yoe + Math.floor(yoe / 4) - Math.floor(yoe / 100));
  const mp = Math.floor((5 * doy + 2) / 153);
  const day = doy - Math.floor((153 * mp + 2) / 5) + 1;
  const month = mp < 10 ? mp + 3 : mp - 9;
  year = year + (month <= 2 ? 1 : 0);

  let rem = ms - days * 86400000;
  if (rem < 0) rem += 86400000;
  const hour = Math.floor(rem / 3600000);
  rem %= 3600000;
  const minute = Math.floor(rem / 60000);
  rem %= 60000;
  const second = Math.floor(rem / 1000);
  return { year, month, day, hour, minute, second };
}

function daysSinceEpoch(year: number, month: number, day: number): number {
  const y = year - (month <= 2 ? 1 : 0);
  const era = Math.floor((y >= 0 ? y : y - 399) / 400);
  const yoe = y - era * 400;
  const mp = month + (month > 2 ? -3 : 9);
  const doy = Math.floor((153 * mp + 2) / 5) + day - 1;
  const doe = yoe * 365 + Math.floor(yoe / 4) - Math.floor(yoe / 100) + doy;
  return era * 146097 + doe - 719468;
}
