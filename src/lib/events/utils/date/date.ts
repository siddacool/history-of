import { DateTime } from 'luxon';

/** Display/input format used by the timeline (`DD-MM-YYYY HH:mm:ss`, 24h). */
export const DISPLAY_DATE_TIME_FORMAT = 'dd-MM-yyyy HH:mm:ss';

/** Accepted display input formats (most specific first). Precision may vary. */
const DISPLAY_PARSE_FORMATS = [
  'dd-MM-yyyy HH:mm:ss',
  'dd-MM-yyyy HH:mm',
  'dd-MM-yyyy',
  'MM-yyyy',
  'yyyy',
] as const;

/**
 * Parses a display-format date/time string (`DD-MM-YYYY HH:mm:ss`, 24h).
 * Accepts variable precision (date-time, date, month-year, year).
 *
 * @param input - Date/time string in display format.
 * @returns A valid Luxon DateTime.
 * @throws {Error} When the input is not a recognized display date/time.
 */
export function parseDisplayDateTime(input: string): DateTime {
  const trimmed = input.trim();

  for (const format of DISPLAY_PARSE_FORMATS) {
    const dt = DateTime.fromFormat(trimmed, format);
    if (dt.isValid) {
      return dt;
    }
  }

  throw new Error(`Invalid display date/time: "${input}"`);
}

/**
 * Formats an ISO datetime string into the timeline display format.
 *
 * @param iso - ISO datetime string (`YYYY-MM-DDTHH:mm:ss` or ISO-compatible).
 * @returns Display-formatted date/time (`DD-MM-YYYY HH:mm:ss`).
 * @throws {Error} When the ISO value is invalid.
 */
export function formatIsoToDisplayDateTime(iso: string): string {
  const dt = parseIsoDateTime(iso);
  return dt.toFormat(DISPLAY_DATE_TIME_FORMAT);
}

/**
 * Parses an ISO datetime string into a Luxon DateTime.
 *
 * @param iso - ISO datetime string.
 * @returns A valid Luxon DateTime.
 * @throws {Error} When the ISO value is invalid.
 */
export function parseIsoDateTime(iso: string): DateTime {
  const dt = DateTime.fromISO(iso);
  if (!dt.isValid) {
    throw new Error(`Invalid ISO date/time: "${iso}" (${dt.invalidReason ?? 'unknown reason'})`);
  }
  return dt;
}

/**
 * Converts a display-format date/time string to an ISO datetime string.
 *
 * @param input - Date/time in display format.
 * @returns ISO datetime string (`YYYY-MM-DDTHH:mm:ss`).
 * @throws {Error} When the input is invalid.
 */
export function displayDateTimeToIso(input: string): string {
  return parseDisplayDateTime(input).toFormat("yyyy-MM-dd'T'HH:mm:ss");
}

/**
 * Converts a Luxon DateTime to an ISO datetime string (seconds precision).
 *
 * @param dt - Luxon DateTime.
 * @returns ISO datetime string (`YYYY-MM-DDTHH:mm:ss`).
 * @throws {Error} When the DateTime is invalid.
 */
export function dateTimeToIso(dt: DateTime): string {
  if (!dt.isValid) {
    throw new Error(`Invalid DateTime: ${dt.invalidReason ?? 'unknown reason'}`);
  }
  return dt.toFormat("yyyy-MM-dd'T'HH:mm:ss");
}

/**
 * Converts an ISO datetime string to epoch milliseconds.
 *
 * @param iso - ISO datetime string.
 * @returns Timestamp in milliseconds.
 * @throws {Error} When the ISO value is invalid.
 */
export function isoToTimestampMs(iso: string): number {
  return parseIsoDateTime(iso).toMillis();
}

/**
 * Checks whether a display-format date/time string is valid.
 *
 * @param input - Date/time string in display format.
 * @returns `true` when the input can be parsed.
 */
export function isValidDisplayDateTime(input: string): boolean {
  const trimmed = input.trim();
  return DISPLAY_PARSE_FORMATS.some((format) => DateTime.fromFormat(trimmed, format).isValid);
}

/**
 * Checks whether an ISO datetime string is valid.
 *
 * @param iso - ISO datetime string.
 * @returns `true` when the ISO value is valid.
 */
export function isValidIsoDateTime(iso: string): boolean {
  if (typeof iso !== 'string' || iso.trim() === '') {
    return false;
  }
  return DateTime.fromISO(iso).isValid;
}
