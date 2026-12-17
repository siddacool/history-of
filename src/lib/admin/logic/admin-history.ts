import type { EraEvent, PointEvent } from '#lib/events';

export type HistoryEntry = { pointEvents: PointEvent[]; eras: EraEvent[] };

export function cloneHistoryEntry(entry: HistoryEntry): HistoryEntry {
  return {
    pointEvents: structuredClone(entry.pointEvents),
    eras: structuredClone(entry.eras),
  };
}

export function pushHistoryStack(undoStack: HistoryEntry[], entry: HistoryEntry, limit = 50): HistoryEntry[] {
  const next = [...undoStack, cloneHistoryEntry(entry)];
  if (next.length > limit) next.shift();
  return next;
}
