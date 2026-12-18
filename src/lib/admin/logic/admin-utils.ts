import { isValidIsoDateTime, isoToTimestampMs, type EraEvent, type PointEvent } from '#lib/events';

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

export function buildValidationIssues(pointEvents: PointEvent[], eras: EraEvent[]): string[] {
  const issues: string[] = [];
  const pointIds = new Set<string>();
  for (const p of pointEvents) {
    if (pointIds.has(p.id)) issues.push(`Duplicate event id: ${p.id}`);
    pointIds.add(p.id);
    if (!p.title.trim()) issues.push(`Event missing title (${p.id})`);
    if (!isValidIsoDateTime(p.date)) issues.push(`Invalid event date: ${p.title || p.id}`);
  }
  const eraIds = new Set<string>();
  for (const e of eras) {
    if (eraIds.has(e.id)) issues.push(`Duplicate era id: ${e.id}`);
    eraIds.add(e.id);
    if (!e.title.trim()) issues.push(`Era missing title (${e.id})`);
    if (!isValidIsoDateTime(e.start) || !isValidIsoDateTime(e.end))
      issues.push(`Invalid era dates: ${e.title || e.id}`);
    else if (isoToTimestampMs(e.start) > isoToTimestampMs(e.end))
      issues.push(`Era start is after end: ${e.title || e.id}`);
  }
  return issues.slice(0, 8);
}

export type AdminFilterState = {
  search: string;
  filterImportant: boolean;
  filterBookmarked: boolean;
  filterHasLink: boolean;
  filterHasTags: boolean;
  filterUnsavedOnly: boolean;
  sortKey: string;
  sortDir: 'asc' | 'desc';
};

export function filterAndSortPoints(args: {
  pointEvents: PointEvent[];
  filters: AdminFilterState;
  isUnsaved: (p: PointEvent) => boolean;
}): PointEvent[] {
  const q = normalize(args.filters.search);
  const { filters } = args;
  const items = args.pointEvents.filter((p) => {
    if (filters.filterImportant && !p.important) return false;
    if (filters.filterBookmarked && !p.bookmarked) return false;
    if (filters.filterHasLink && !p.url) return false;
    if (filters.filterHasTags && !(p.tags ?? []).length) return false;
    if (filters.filterUnsavedOnly && !args.isUnsaved(p)) return false;
    if (!q) return true;
    return (
      normalize(p.title).includes(q) ||
      normalize(p.description ?? '').includes(q) ||
      normalize(p.date).includes(q) ||
      (p.tags ?? []).some((t) => normalize(t).includes(q))
    );
  });
  return [...items].sort((a, b) => {
    if (filters.sortKey === 'date') return compareValues(a.date, b.date, filters.sortDir);
    if (filters.sortKey === 'title') return compareValues(a.title, b.title, filters.sortDir);
    if (filters.sortKey === 'updatedAt')
      return compareValues(a.updatedAt, b.updatedAt, filters.sortDir);
    return compareValues(a.createdAt, b.createdAt, filters.sortDir);
  });
}

export function filterAndSortEras(args: {
  eras: EraEvent[];
  filters: AdminFilterState;
  isUnsaved: (e: EraEvent) => boolean;
}): EraEvent[] {
  const q = normalize(args.filters.search);
  const { filters } = args;
  const items = args.eras.filter((e) => {
    if (filters.filterImportant && !e.important) return false;
    if (filters.filterBookmarked && !e.bookmarked) return false;
    if (filters.filterHasLink && !e.url) return false;
    if (filters.filterHasTags && !(e.tags ?? []).length) return false;
    if (filters.filterUnsavedOnly && !args.isUnsaved(e)) return false;
    if (!q) return true;
    return (
      normalize(e.title).includes(q) ||
      normalize(e.description ?? '').includes(q) ||
      normalize(e.start).includes(q) ||
      normalize(e.end).includes(q) ||
      (e.tags ?? []).some((t) => normalize(t).includes(q))
    );
  });
  return [...items].sort((a, b) => {
    if (filters.sortKey === 'start') return compareValues(a.start, b.start, filters.sortDir);
    if (filters.sortKey === 'end') return compareValues(a.end, b.end, filters.sortDir);
    if (filters.sortKey === 'title') return compareValues(a.title, b.title, filters.sortDir);
    if (filters.sortKey === 'updatedAt')
      return compareValues(a.updatedAt, b.updatedAt, filters.sortDir);
    return compareValues(a.createdAt, b.createdAt, filters.sortDir);
  });
}
