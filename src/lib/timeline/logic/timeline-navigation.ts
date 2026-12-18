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

export function getNavigableOffsetItem(
  items: NavigableItem[],
  selected: { kind: 'point' | 'era'; id: string } | null,
  offset: number,
): NavigableItem | null {
  if (items.length === 0) return null;
  const currentIndex = selected
    ? items.findIndex((item) => item.kind === selected.kind && item.id === selected.id)
    : -1;
  const nextIndex =
    currentIndex === -1
      ? offset > 0
        ? 0
        : items.length - 1
      : Math.max(0, Math.min(items.length - 1, currentIndex + offset));
  return items[nextIndex] ?? null;
}

export type CanvasKeyAction =
  | { type: 'select-offset'; offset: number }
  | { type: 'select-first' }
  | { type: 'select-last' }
  | { type: 'clear-selection' }
  | null;

export function getCanvasKeyAction(key: string, vertical: boolean): CanvasKeyAction {
  if (key === 'ArrowRight' || (!vertical && key === 'ArrowDown'))
    return { type: 'select-offset', offset: 1 };
  if (key === 'ArrowLeft' || (!vertical && key === 'ArrowUp'))
    return { type: 'select-offset', offset: -1 };
  if (vertical && key === 'ArrowDown') return { type: 'select-offset', offset: 1 };
  if (vertical && key === 'ArrowUp') return { type: 'select-offset', offset: -1 };
  if (key === 'Home') return { type: 'select-first' };
  if (key === 'End') return { type: 'select-last' };
  if (key === 'Escape') return { type: 'clear-selection' };
  return null;
}
