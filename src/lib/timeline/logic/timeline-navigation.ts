import { isoToTimestampMs } from '#lib/events';
import type { EraEvent, PointEvent } from '#lib/events';

export type NavigableItem = {
  kind: 'point' | 'era';
  id: string;
  ms: number;
  label: string;
};

export function buildNavigableItems(pointEvents: PointEvent[], eras: EraEvent[]): NavigableItem[] {
  return [
    ...pointEvents.map((p) => ({
      kind: 'point' as const,
      id: p.id,
      ms: isoToTimestampMs(p.date),
      label: p.title,
    })),
    ...eras.map((e) => ({
      kind: 'era' as const,
      id: e.id,
      ms: isoToTimestampMs(e.start),
      label: e.title,
    })),
  ].sort((a, b) => a.ms - b.ms);
}
