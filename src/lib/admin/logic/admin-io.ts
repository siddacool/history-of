import type { EraEvent, PointEvent, TimelineData } from '#lib/events';

export function fmtDate(iso: string | undefined): string {
  if (!iso) return '';
  return iso.slice(0, 10);
}

export function fmtDateTime(iso: string | undefined): string {
  if (!iso) return '';
  return iso.replace('T', ' ').slice(0, 19);
}

export function csvEscape(value: string): string {
  const v = value ?? '';
  return /[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v;
}

export function downloadBlob(name: string, blob: Blob): void {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  URL.revokeObjectURL(url);
}

export function buildTimelineCsv(pointEvents: PointEvent[], eras: EraEvent[]): string {
  const rows = [
    [
      'kind',
      'id',
      'title',
      'date',
      'start',
      'end',
      'description',
      'color',
      'url',
      'tags',
      'createdAt',
      'updatedAt',
    ],
    ...pointEvents.map((p) => [
      'point',
      p.id,
      p.title,
      p.date,
      '',
      '',
      p.description ?? '',
      '',
      p.url ?? '',
      (p.tags ?? []).join('|'),
      p.createdAt,
      p.updatedAt,
    ]),
    ...eras.map((e) => [
      'era',
      e.id,
      e.title,
      '',
      e.start,
      e.end,
      e.description ?? '',
      e.color ?? '',
      e.url ?? '',
      (e.tags ?? []).join('|'),
      e.createdAt,
      e.updatedAt,
    ]),
  ];
  return rows.map((r) => r.map((c) => csvEscape(String(c ?? ''))).join(',')).join('\n');
}

export function buildTimelineExport(payload: TimelineData): Blob {
  return new Blob([JSON.stringify(payload, null, 2) + '\n'], { type: 'application/json' });
}

export function mergeImportedTimeline(
  currentPoints: PointEvent[],
  currentEras: EraEvent[],
  imported: TimelineData,
): { pointEvents: PointEvent[]; eras: EraEvent[]; addedPoints: number; addedEras: number } {
  const existingPointIds = new Set(currentPoints.map((p) => p.id));
  const existingEraIds = new Set(currentEras.map((e) => e.id));
  const newPoints = imported.pointEvents.filter((p) => !existingPointIds.has(p.id));
  const newEras = imported.eras.filter((e) => !existingEraIds.has(e.id));
  return {
    pointEvents: [...currentPoints, ...newPoints],
    eras: [...currentEras, ...newEras],
    addedPoints: newPoints.length,
    addedEras: newEras.length,
  };
}
