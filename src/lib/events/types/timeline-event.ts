export type EventConnectionRelation = 'before' | 'after' | 'related';

export interface EventConnection {
  /** Target event/era id. */
  targetId: string;
  /** Relationship direction/type. */
  relation: EventConnectionRelation;
}

/**
 * A single point-in-time event on the timeline.
 */
export interface PointEvent {
  /** Stable unique identifier. */
  id: string;
  /** Human-readable event title. */
  title: string;
  /** Optional longer description shown in details UI. */
  description?: string;
  /** Optional external link. */
  url?: string;
  /** Optional tags for filtering/grouping. */
  tags?: string[];
  /** Mark as an important/highlighted event. */
  important?: boolean;
  /** Mark as bookmarked. */
  bookmarked?: boolean;
  /** ISO datetime string (`YYYY-MM-DDTHH:mm:ss` or ISO-compatible). */
  date: string;
  /** ISO datetime when the record was created. */
  createdAt: string;
  /** Related/connected timeline items. */
  connections?: EventConnection[];
  /** ISO datetime when the record was last updated. */
  updatedAt: string;
}

/**
 * A span event representing an era/period on the timeline.
 */
export interface EraEvent {
  /** Stable unique identifier. */
  id: string;
  /** Human-readable era title. */
  title: string;
  /** Optional longer description shown in details UI. */
  description?: string;
  /** Optional display color (hex/rgb/css color). */
  color?: string;
  /** Optional external link. */
  url?: string;
  /** Optional tags for filtering/grouping. */
  tags?: string[];
  /** Mark as an important/highlighted era. */
  important?: boolean;
  /** Mark as bookmarked. */
  bookmarked?: boolean;
  /** ISO datetime string for the era start. */
  start: string;
  /** ISO datetime string for the era end. */
  end: string;
  /** ISO datetime when the record was created. */
  createdAt: string;
  /** Related/connected timeline items. */
  connections?: EventConnection[];
  /** ISO datetime when the record was last updated. */
  updatedAt: string;
}

/** Current timeline JSON schema version. */
export const TIMELINE_SCHEMA_VERSION = 1;

/**
 * Timeline data file shape (`timeline.json`).
 */
export interface TimelineData {
  /** Schema version for migrations/compatibility. */
  schemaVersion?: number;
  pointEvents: PointEvent[];
  eras: EraEvent[];
}
