import { describe, expect, it } from 'vitest';
import {
  dateTimeToIso,
  displayDateTimeToIso,
  formatIsoToDisplayDateTime,
  isValidDisplayDateTime,
  isValidIsoDateTime,
  isoToTimestampMs,
  parseDisplayDateTime,
  parseIsoDateTime,
} from './date';

describe('date utils', () => {
  it('parses a display date/time into a DateTime', () => {
    const dt = parseDisplayDateTime('20-07-1969 20:17:00');

    expect(dt.isValid).toBe(true);
    expect(dt.year).toBe(1969);
    expect(dt.month).toBe(7);
    expect(dt.day).toBe(20);
    expect(dt.hour).toBe(20);
    expect(dt.minute).toBe(17);
    expect(dt.second).toBe(0);
  });

  it('parses variable-precision display dates', () => {
    expect(parseDisplayDateTime('20-07-1969').toFormat("yyyy-MM-dd'T'HH:mm:ss")).toBe(
      '1969-07-20T00:00:00',
    );
    expect(parseDisplayDateTime('07-1969').toFormat("yyyy-MM-dd'T'HH:mm:ss")).toBe(
      '1969-07-01T00:00:00',
    );
    expect(parseDisplayDateTime('1969').toFormat("yyyy-MM-dd'T'HH:mm:ss")).toBe(
      '1969-01-01T00:00:00',
    );
  });

  it('throws on invalid display date/time', () => {
    expect(() => parseDisplayDateTime('not-a-date')).toThrow(/Invalid display date\/time/);
  });

  it('formats ISO to display date/time', () => {
    expect(formatIsoToDisplayDateTime('1969-07-20T20:17:00')).toBe('20-07-1969 20:17:00');
  });

  it('converts display date/time to ISO', () => {
    expect(displayDateTimeToIso('20-07-1969 20:17:00')).toBe('1969-07-20T20:17:00');
  });

  it('parses ISO date/time', () => {
    const dt = parseIsoDateTime('1945-09-02T00:00:00');
    expect(dt.year).toBe(1945);
    expect(dt.month).toBe(9);
    expect(dt.day).toBe(2);
  });

  it('throws on invalid ISO date/time', () => {
    expect(() => parseIsoDateTime('1945-99-99T00:00:00')).toThrow(/Invalid ISO date\/time/);
  });

  it('converts DateTime to ISO seconds', () => {
    const dt = parseDisplayDateTime('01-01-2000 01:02:03');
    expect(dateTimeToIso(dt)).toBe('2000-01-01T01:02:03');
  });

  it('converts ISO to timestamp milliseconds', () => {
    expect(isoToTimestampMs('1970-01-01T00:00:00Z')).toBe(0);
  });

  it('validates display and ISO date/time strings', () => {
    expect(isValidDisplayDateTime('20-07-1969 20:17:00')).toBe(true);
    expect(isValidDisplayDateTime('20-07-1969')).toBe(true);
    expect(isValidDisplayDateTime('99-99-9999 99:99:99')).toBe(false);

    expect(isValidIsoDateTime('1969-07-20T20:17:00')).toBe(true);
    expect(isValidIsoDateTime('not-iso')).toBe(false);
    expect(isValidIsoDateTime('')).toBe(false);
  });
});
