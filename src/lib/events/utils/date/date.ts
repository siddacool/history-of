/** Display format used by the timeline (`DD-MM-YYYY`). */
export const DISPLAY_DATE_TIME_FORMAT = 'dd-MM-yyyy';

export type DatePrecision = 'year' | 'month' | 'day' | 'datetime';

export interface CalendarDateValue {
  kind: 'calendar';
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
  precision: DatePrecision;
}

export interface DeepTimeDateValue {
  kind: 'deep-time';
  /** Numeric year value (negative for before year 0 / deep past in this model). */
  year: number;
  unit: 'year';
}

export type StructuredDateValue = CalendarDateValue | DeepTimeDateValue;

interface ParsedDisplay {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
  precision: DatePrecision;
}

const DISPLAY_PARSE_PATTERNS: Array<{
  re: RegExp;
  precision: DatePrecision;
}> = [
  { re: /^(\d{2})-(\d{2})-(-?\d{4,}) (\d{2}):(\d{2}):(\d{2})$/, precision: 'datetime' },
  { re: /^(\d{2})-(\d{2})-(-?\d{4,}) (\d{2}):(\d{2})$/, precision: 'datetime' },
  { re: /^(\d{2})-(\d{2})-(-?\d{4,})$/, precision: 'day' },
  { re: /^(\d{2})-(-?\d{4,})$/, precision: 'month' },
  { re: /^(-?\d{4,})$/, precision: 'year' },
];

function pad2(n: number): string {
  return String(Math.abs(n)).padStart(2, '0');
}

function pad4(n: number): string {
  return String(Math.abs(n)).padStart(4, '0');
}

function isLeapYear(year: number): boolean {
  // Proleptic Gregorian
  if (year % 400 === 0) return true;
  if (year % 100 === 0) return false;
  return year % 4 === 0;
}

function daysInMonth(year: number, month: number): number {
  if (month === 2) return isLeapYear(year) ? 29 : 28;
  if ([4, 6, 9, 11].includes(month)) return 30;
  return 31;
}

function isValidDateParts(
  y: number,
  m: number,
  d: number,
  hh: number,
  mm: number,
  ss: number,
): boolean {
  if (!Number.isInteger(y)) return false;
  if (!Number.isInteger(m) || m < 1 || m > 12) return false;
  if (!Number.isInteger(d) || d < 1 || d > daysInMonth(y, m)) return false;
  if (!Number.isInteger(hh) || hh < 0 || hh > 23) return false;
  if (!Number.isInteger(mm) || mm < 0 || mm > 59) return false;
  if (!Number.isInteger(ss) || ss < 0 || ss > 59) return false;
  return true;
}

function toIsoString(y: number, m: number, d: number, hh: number, mm: number, ss: number): string {
  const sign = y < 0 ? '-' : '';
  return `${sign}${pad4(y)}-${pad2(m)}-${pad2(d)}T${pad2(hh)}:${pad2(mm)}:${pad2(ss)}`;
}

function parseIsoParts(iso: string): ParsedDisplay | null {
  if (typeof iso !== 'string') return null;
  const m = iso
    .trim()
    .match(/^(-?\d{4,})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.\d+)?(?:Z|[+-]\d{2}:?\d{2})?$/);
  if (!m) return null;
  const year = Number(m[1]);
  const month = Number(m[2]);
  const day = Number(m[3]);
  const hour = Number(m[4]);
  const minute = Number(m[5]);
  const second = Number(m[6]);
  if (!isValidDateParts(year, month, day, hour, minute, second)) return null;
  return { year, month, day, hour, minute, second, precision: 'datetime' };
}

function parseDisplayParts(input: string): ParsedDisplay | null {
  const trimmed = input.trim();
  for (const { re, precision } of DISPLAY_PARSE_PATTERNS) {
    const m = trimmed.match(re);
    if (!m) continue;
    let year = 0;
    let month = 1;
    let day = 1;
    let hour = 0;
    let minute = 0;
    let second = 0;
    if (precision === 'datetime' && m.length === 7) {
      day = Number(m[1]);
      month = Number(m[2]);
      year = Number(m[3]);
      hour = Number(m[4]);
      minute = Number(m[5]);
      second = Number(m[6]);
    } else if (precision === 'datetime' && m.length === 6) {
      day = Number(m[1]);
      month = Number(m[2]);
      year = Number(m[3]);
      hour = Number(m[4]);
      minute = Number(m[5]);
    } else if (precision === 'day') {
      day = Number(m[1]);
      month = Number(m[2]);
      year = Number(m[3]);
    } else if (precision === 'month') {
      month = Number(m[1]);
      year = Number(m[2]);
    } else {
      year = Number(m[1]);
    }
    if (!isValidDateParts(year, month, day, hour, minute, second)) return null;
    return { year, month, day, hour, minute, second, precision };
  }
  return null;
}

function toStructured(parts: ParsedDisplay): CalendarDateValue {
  return { kind: 'calendar', ...parts };
}

/**
 * Parses a display-format date/time string.
 * Accepts variable precision (date-time, date, month-year, year).
 */
export function parseDisplayDateTime(input: string): CalendarDateValue {
  const parts = parseDisplayParts(input);
  if (!parts) throw new Error(`Invalid display date/time: "${input}"`);
  return toStructured(parts);
}

/**
 * Formats an ISO datetime string into the timeline display format.
 */
export function formatIsoToDisplayDateTime(iso: string): string {
  const parts = parseIsoDateTimeParts(iso);
  if (parts.year < 0) {
    return `${pad2(parts.day)}-${pad2(parts.month)}-${pad4(parts.year)} BCE`;
  }
  return `${pad2(parts.day)}-${pad2(parts.month)}-${pad4(parts.year)}`;
}

function parseIsoDateTimeParts(iso: string): ParsedDisplay {
  const parts = parseIsoParts(iso);
  if (!parts) {
    throw new Error(`Invalid ISO date/time: "${iso}"`);
  }
  return parts;
}

/**
 * Parses an ISO datetime string into a structured calendar date value.
 */
export function parseIsoDateTime(iso: string): CalendarDateValue {
  return toStructured(parseIsoDateTimeParts(iso));
}

/**
 * Converts a display-format date/time string to an ISO datetime string.
 */
export function displayDateTimeToIso(input: string): string {
  const p = parseDisplayDateTime(input);
  return toIsoString(p.year, p.month, p.day, p.hour, p.minute, p.second);
}

/**
 * Converts a structured calendar date/time to an ISO datetime string (seconds precision).
 */
export function dateTimeToIso(dt: CalendarDateValue): string {
  if (
    dt.kind !== 'calendar' ||
    !isValidDateParts(dt.year, dt.month, dt.day, dt.hour, dt.minute, dt.second)
  ) {
    throw new Error('Invalid DateTime');
  }
  return toIsoString(dt.year, dt.month, dt.day, dt.hour, dt.minute, dt.second);
}

/**
 * Converts an ISO datetime string to epoch milliseconds.
 * Uses UTC math (supports negative years).
 */
export function isoToTimestampMs(iso: string): number {
  const p = parseIsoDateTimeParts(iso);
  return utcMs(p.year, p.month, p.day, p.hour, p.minute, p.second);
}

function utcMs(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
  second: number,
): number {
  // Use Date.UTC for years 100-9999 safely-ish by shifting, and for normal years directly.
  // Date.UTC uses 1900+year for 0-99, so handle all years via astronomical year math.
  // Astronomical year: 1 BCE = 0, 2 BCE = -1, etc. JS Date uses same system.
  const jsYear = year;
  // For safety across ranges, compute via Date.UTC with a base year then adjust days.
  // Easier: use Date.UTC but correct for <100 and very negative years manually.
  if (year >= 100 && year <= 9999) {
    return Date.UTC(year, month - 1, day, hour, minute, second);
  }
  // Manual epoch ms calculation (proleptic Gregorian)
  const days = daysSinceEpoch(year, month, day);
  return days * 86400000 + hour * 3600000 + minute * 60000 + second * 1000;
}

function daysSinceEpoch(year: number, month: number, day: number): number {
  // Days from 1970-01-01 (UTC) to given date.
  // Algorithm based on civil calendar day count.
  const y = year - (month <= 2 ? 1 : 0);
  const era = Math.floor((y >= 0 ? y : y - 399) / 400);
  const yoe = y - era * 400;
  const mp = month + (month > 2 ? -3 : 9);
  const doy = Math.floor((153 * mp + 2) / 5) + day - 1;
  const doe = yoe * 365 + Math.floor(yoe / 4) - Math.floor(yoe / 100) + doy;
  return era * 146097 + doe - 719468;
}

/**
 * Checks whether a display-format date/time string is valid.
 */
export function isValidDisplayDateTime(input: string): boolean {
  return parseDisplayParts(input) !== null;
}

/**
 * Checks whether an ISO datetime string is valid.
 */
export function isValidIsoDateTime(iso: string): boolean {
  return parseIsoParts(iso) !== null;
}

/** Minimal adapter: normalize any supported calendar ISO/display to structured value. */
export function parseFlexibleDate(input: string): StructuredDateValue {
  const iso = parseIsoParts(input);
  if (iso) return toStructured(iso);
  const display = parseDisplayParts(input);
  if (display) return toStructured(display);
  throw new Error(`Invalid date: "${input}"`);
}
