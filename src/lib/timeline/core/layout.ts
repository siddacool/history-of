import type { EraEvent } from '#lib/events';
import { isoToTimestampMs } from '#lib/events';

export interface EraLayoutItem {
  era: EraEvent;
  startMs: number;
  endMs: number;
  lane: number;
}

export interface EraLayoutResult {
  items: EraLayoutItem[];
  laneCount: number;
}

/**
 * Packs era events into non-overlapping horizontal lanes.
 *
 * Uses a greedy interval-coloring approach (stable by start time).
 */
export function layoutEras(eras: EraEvent[]): EraLayoutResult {
  const sorted = [...eras]
    .map((era) => ({
      era,
      startMs: isoToTimestampMs(era.start),
      endMs: isoToTimestampMs(era.end),
      lane: 0,
    }))
    .sort((a, b) => a.startMs - b.startMs || a.endMs - b.endMs);

  /** End timestamp of the last era placed in each lane. */
  const laneEnds: number[] = [];

  for (const item of sorted) {
    let laneIndex = laneEnds.findIndex((laneEnd) => item.startMs >= laneEnd);
    if (laneIndex === -1) {
      laneIndex = laneEnds.length;
      laneEnds.push(item.endMs);
    } else {
      laneEnds[laneIndex] = item.endMs;
    }
    item.lane = laneIndex;
  }

  return {
    items: sorted,
    laneCount: Math.max(laneEnds.length, 1),
  };
}
