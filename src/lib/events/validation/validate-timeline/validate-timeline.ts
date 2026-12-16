import { isValidIsoDateTime, isoToTimestampMs } from '../../utils/date/date';
import { TIMELINE_SCHEMA_VERSION, type TimelineData } from '../../types/timeline-event';

/** Result of validating timeline data. */
export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

/**
 * Validates a point event.
 *
 * @param value - Value to validate.
 * @param index - Index in the source array (for error messages).
 * @returns Validation errors (empty when valid).
 */
export function validatePointEvent(value: unknown, index: number): string[] {
  const errors: string[] = [];
  const label = `pointEvents[${index}]`;

  if (!isRecord(value)) {
    return [`${label}: must be an object`];
  }

  validateRequiredString(value, 'id', label, errors);
  validateRequiredString(value, 'title', label, errors);
  validateOptionalString(value, 'description', label, errors);
  validateOptionalString(value, 'url', label, errors);
  validateOptionalStringArray(value, 'tags', label, errors);
  validateOptionalBoolean(value, 'important', label, errors);
  validateOptionalBoolean(value, 'bookmarked', label, errors);
  validateOptionalConnections(value, 'connections', label, errors);

  if (!hasRequiredString(value, 'date')) {
    errors.push(`${label}.date: is required`);
  } else if (!isValidIsoDateTime(value.date)) {
    errors.push(`${label}.date: must be a valid ISO date/time`);
  }

  validateRequiredIso(value, 'createdAt', label, errors);
  validateRequiredIso(value, 'updatedAt', label, errors);

  return errors;
}

/**
 * Validates an era event.
 *
 * @param value - Value to validate.
 * @param index - Index in the source array (for error messages).
 * @returns Validation errors (empty when valid).
 */
export function validateEraEvent(value: unknown, index: number): string[] {
  const errors: string[] = [];
  const label = `eras[${index}]`;

  if (!isRecord(value)) {
    return [`${label}: must be an object`];
  }

  validateRequiredString(value, 'id', label, errors);
  validateRequiredString(value, 'title', label, errors);
  validateOptionalString(value, 'description', label, errors);
  validateOptionalString(value, 'url', label, errors);
  validateOptionalStringArray(value, 'tags', label, errors);
  validateOptionalBoolean(value, 'important', label, errors);
  validateOptionalBoolean(value, 'bookmarked', label, errors);
  validateOptionalConnections(value, 'connections', label, errors);

  const hasStart = hasRequiredString(value, 'start');
  const hasEnd = hasRequiredString(value, 'end');

  if (!hasStart) {
    errors.push(`${label}.start: is required`);
  } else if (!isValidIsoDateTime(value.start)) {
    errors.push(`${label}.start: must be a valid ISO date/time`);
  }

  if (!hasEnd) {
    errors.push(`${label}.end: is required`);
  } else if (!isValidIsoDateTime(value.end)) {
    errors.push(`${label}.end: must be a valid ISO date/time`);
  }

  if (hasStart && hasEnd && isValidIsoDateTime(value.start) && isValidIsoDateTime(value.end)) {
    if (isoToTimestampMs(value.start) >= isoToTimestampMs(value.end)) {
      errors.push(`${label}: start must be before end`);
    }
  }

  validateRequiredIso(value, 'createdAt', label, errors);
  validateRequiredIso(value, 'updatedAt', label, errors);

  return errors;
}

/**
 * Validates the full timeline data shape.
 *
 * @param value - Value to validate.
 * @returns Validation result with errors.
 */
export function validateTimelineData(value: unknown): ValidationResult {
  const errors: string[] = [];

  if (!isRecord(value)) {
    return { valid: false, errors: ['timeline data: must be an object'] };
  }

  if (!Array.isArray(value.pointEvents)) {
    errors.push('pointEvents: must be an array');
  } else {
    value.pointEvents.forEach((event, index) => {
      errors.push(...validatePointEvent(event, index));
    });
  }

  if (!Array.isArray(value.eras)) {
    errors.push('eras: must be an array');
  } else {
    value.eras.forEach((era, index) => {
      errors.push(...validateEraEvent(era, index));
    });
  }

  if ('schemaVersion' in value && value.schemaVersion !== undefined) {
    if (
      typeof value.schemaVersion !== 'number' ||
      !Number.isInteger(value.schemaVersion) ||
      value.schemaVersion < 1
    ) {
      errors.push('schemaVersion: must be a positive integer');
    } else if (value.schemaVersion > TIMELINE_SCHEMA_VERSION) {
      errors.push(
        `schemaVersion: unsupported version ${value.schemaVersion} (max supported: ${TIMELINE_SCHEMA_VERSION})`,
      );
    }
  }

  return { valid: errors.length === 0, errors };
}

/**
 * Validates and returns timeline data as a typed value.
 *
 * @param value - Value to validate.
 * @returns The validated timeline data.
 * @throws {Error} When validation fails.
 */
export function parseTimelineData(value: unknown): TimelineData {
  const result = validateTimelineData(value);
  if (!result.valid) {
    throw new Error(`Invalid timeline data:\n- ${result.errors.join('\n- ')}`);
  }

  const v = value as TimelineData;
  return {
    schemaVersion: TIMELINE_SCHEMA_VERSION,
    pointEvents: v.pointEvents,
    eras: v.eras,
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function hasRequiredString(
  value: Record<string, unknown>,
  field: string,
): value is Record<string, unknown> & Record<typeof field, string> {
  return typeof value[field] === 'string' && value[field].trim().length > 0;
}

function validateRequiredString(
  value: Record<string, unknown>,
  field: string,
  label: string,
  errors: string[],
): void {
  if (!hasRequiredString(value, field)) {
    errors.push(`${label}.${field}: is required`);
  }
}

function validateOptionalBoolean(
  value: Record<string, unknown>,
  field: string,
  label: string,
  errors: string[],
): void {
  if (!(field in value) || value[field] === undefined) return;
  if (typeof value[field] !== 'boolean') {
    errors.push(`${label}.${field}: must be a boolean`);
  }
}

function validateOptionalStringArray(
  value: Record<string, unknown>,
  field: string,
  label: string,
  errors: string[],
): void {
  if (!(field in value) || value[field] === undefined) return;
  const v = value[field];
  if (!Array.isArray(v) || !v.every((x) => typeof x === 'string')) {
    errors.push(`${label}.${field}: must be an array of strings`);
  }
}
function validateOptionalString(
  value: Record<string, unknown>,
  field: string,
  label: string,
  errors: string[],
): void {
  if (field in value && value[field] !== undefined && typeof value[field] !== 'string') {
    errors.push(`${label}.${field}: must be a string`);
  }
}

function validateRequiredIso(
  value: Record<string, unknown>,
  field: string,
  label: string,
  errors: string[],
): void {
  if (!hasRequiredString(value, field)) {
    errors.push(`${label}.${field}: is required`);
    return;
  }
  if (!isValidIsoDateTime(value[field])) {
    errors.push(`${label}.${field}: must be a valid ISO date/time`);
  }
}

function validateOptionalConnections(
  value: Record<string, unknown>,
  field: string,
  label: string,
  errors: string[],
): void {
  if (!(field in value) || value[field] === undefined) return;
  const v = value[field];
  if (!Array.isArray(v)) {
    errors.push(`${label}.${field}: must be an array`);
    return;
  }
  v.forEach((item, i) => {
    const p = `${label}.${field}[${i}]`;
    if (!isRecord(item)) {
      errors.push(`${p}: must be an object`);
      return;
    }
    if (!hasRequiredString(item, 'targetId')) errors.push(`${p}.targetId: is required`);
    if (item.relation !== 'before' && item.relation !== 'after' && item.relation !== 'related') {
      errors.push(`${p}.relation: must be "before", "after", or "related"`);
    }
  });
}
