import type { EraEvent, PointEvent } from '#lib/events';

export type EventKind = 'point' | 'era';

export function makeId(prefix: 'point' | 'era'): string {
  const id =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  return `${prefix}-${id}`;
}

export function normalize(s: string): string {
  return s.trim().toLowerCase();
}

export function compareValues(
  a: string | number | undefined,
  b: string | number | undefined,
  dir: 'asc' | 'desc',
): number {
  const av = a ?? '';
  const bv = b ?? '';
  if (av === bv) return 0;
  const base =
    typeof av === 'string' && typeof bv === 'string' ? av.localeCompare(bv) : av < bv ? -1 : 1;
  return dir === 'asc' ? base : -base;
}

export function snapshot(items: unknown): string {
  return JSON.stringify(items);
}

export function makePointMap(items: PointEvent[]): Map<string, string> {
  return new Map(items.map((p) => [p.id, snapshot(p)]));
}

export function makeEraMap(items: EraEvent[]): Map<string, string> {
  return new Map(items.map((e) => [e.id, snapshot(e)]));
}

export function pointChangeState(
  point: PointEvent,
  baselinePointById: Map<string, string>,
): 'new' | 'edited' | null {
  const base = baselinePointById.get(point.id);
  if (!base) return 'new';
  return base !== snapshot(point) ? 'edited' : null;
}

export function eraChangeState(
  era: EraEvent,
  baselineEraById: Map<string, string>,
): 'new' | 'edited' | null {
  const base = baselineEraById.get(era.id);
  if (!base) return 'new';
  return base !== snapshot(era) ? 'edited' : null;
}

export function listPath(appBase: string, kind: EventKind): string {
  return `${appBase}/admin/${kind === 'point' ? 'events' : 'eras'}`;
}
export function newPath(appBase: string, kind: EventKind): string {
  return `${listPath(appBase, kind)}/new`;
}
export function editPath(appBase: string, kind: EventKind, id: string): string {
  return `${listPath(appBase, kind)}/${encodeURIComponent(id)}`;
}
