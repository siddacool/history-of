import { describe, expect, it } from 'vitest';
import {
  parseTimelineData,
  validateEraEvent,
  validatePointEvent,
  validateTimelineData,
} from './validate-timeline';
import timelineJson from '../../resources/timeline.json';

const validPoint = {
  id: 'moon-landing',
  title: 'Apollo 11 Moon Landing',
  description: 'Neil Armstrong and Buzz Aldrin land on the Moon.',
  date: '1969-07-20T20:17:00',
  createdAt: '2026-12-14T00:00:00',
  updatedAt: '2026-12-14T00:00:00',
};

const validEra = {
  id: 'world-war-2',
  title: 'World War II',
  description: 'Global war.',
  start: '1939-09-01T00:00:00',
  end: '1945-09-02T00:00:00',
  createdAt: '2026-12-14T00:00:00',
  updatedAt: '2026-12-14T00:00:00',
};

describe('validatePointEvent', () => {
  it('accepts a valid point event', () => {
    expect(validatePointEvent(validPoint, 0)).toEqual([]);
  });

  it('reports missing required fields', () => {
    expect(validatePointEvent({}, 0)).toEqual([
      'pointEvents[0].id: is required',
      'pointEvents[0].title: is required',
      'pointEvents[0].date: is required',
      'pointEvents[0].createdAt: is required',
      'pointEvents[0].updatedAt: is required',
    ]);
  });

  it('reports invalid date', () => {
    expect(validatePointEvent({ ...validPoint, date: 'bad-date' }, 1)).toEqual([
      'pointEvents[1].date: must be a valid ISO date/time',
    ]);
  });
});

describe('validateEraEvent', () => {
  it('accepts a valid era', () => {
    expect(validateEraEvent(validEra, 0)).toEqual([]);
  });

  it('reports missing required fields', () => {
    expect(validateEraEvent({}, 2)).toEqual([
      'eras[2].id: is required',
      'eras[2].title: is required',
      'eras[2].start: is required',
      'eras[2].end: is required',
      'eras[2].createdAt: is required',
      'eras[2].updatedAt: is required',
    ]);
  });

  it('reports start >= end', () => {
    expect(
      validateEraEvent(
        { ...validEra, start: '2000-01-01T00:00:00', end: '1999-01-01T00:00:00' },
        0,
      ),
    ).toEqual(['eras[0]: start must be before end']);
  });

  it('reports invalid dates', () => {
    expect(validateEraEvent({ ...validEra, start: 'nope', end: 'also-nope' }, 0)).toEqual([
      'eras[0].start: must be a valid ISO date/time',
      'eras[0].end: must be a valid ISO date/time',
    ]);
  });
});

describe('validateTimelineData', () => {
  it('accepts valid timeline data', () => {
    expect(validateTimelineData({ pointEvents: [validPoint], eras: [validEra] })).toEqual({
      valid: true,
      errors: [],
    });
  });

  it('accepts the sample timeline.json', () => {
    const result = validateTimelineData(timelineJson);
    expect(result.valid).toBe(true);
    expect(result.errors).toEqual([]);
  });

  it('reports invalid top-level shape', () => {
    expect(validateTimelineData(null)).toEqual({
      valid: false,
      errors: ['timeline data: must be an object'],
    });
  });

  it('reports missing arrays', () => {
    expect(validateTimelineData({})).toEqual({
      valid: false,
      errors: ['pointEvents: must be an array', 'eras: must be an array'],
    });
  });
});

describe('parseTimelineData', () => {
  it('returns typed data when valid', () => {
    const data = parseTimelineData({ pointEvents: [validPoint], eras: [validEra] });
    expect(data.pointEvents[0].id).toBe('moon-landing');
  });

  it('throws when invalid', () => {
    expect(() => parseTimelineData({ pointEvents: [{}], eras: [] })).toThrow(
      /Invalid timeline data/,
    );
  });
});
