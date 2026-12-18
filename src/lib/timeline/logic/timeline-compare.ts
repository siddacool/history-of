export type CompareRef = { kind: 'point' | 'era'; id: string };

export function compareRefForSelection(
  selectedPointId: string | null,
  selectedEraId: string | null,
): CompareRef | null {
  if (selectedPointId) return { kind: 'point', id: selectedPointId };
  if (selectedEraId) return { kind: 'era', id: selectedEraId };
  return null;
}

export function isComparedRef(items: CompareRef[], ref: CompareRef): boolean {
  return items.some((i) => i.kind === ref.kind && i.id === ref.id);
}

export function toggleCompareItems(items: CompareRef[], ref: CompareRef): CompareRef[] {
  return isComparedRef(items, ref)
    ? items.filter((i) => !(i.kind === ref.kind && i.id === ref.id))
    : [...items, ref];
}

export type CompareListItem = {
  kind: CompareRef['kind'];
  id: string;
  label: string;
  meta: string;
};

export function buildCompareAddItems(args: {
  eras: Array<{ id: string; title: string; startLabel: string; endLabel: string }>;
  points: Array<{ id: string; title: string; dateLabel: string }>;
  compareItems: CompareRef[];
}): CompareListItem[] {
  const selected = new Set(args.compareItems.map((i) => i.kind + ':' + i.id));
  return [
    ...args.eras.map((e) => ({
      kind: 'era' as const,
      id: e.id,
      label: e.title,
      meta: `${e.startLabel} → ${e.endLabel}`,
    })),
    ...args.points.map((p) => ({
      kind: 'point' as const,
      id: p.id,
      label: p.title,
      meta: p.dateLabel,
    })),
  ].filter((i) => !selected.has(i.kind + ':' + i.id));
}

export function buildPaletteItems(args: {
  eras: Array<{ id: string; title: string; startLabel: string; endLabel: string }>;
  points: Array<{ id: string; title: string; dateLabel: string }>;
}): CompareListItem[] {
  return [
    ...args.eras.map((e) => ({
      kind: 'era' as const,
      id: e.id,
      label: e.title,
      meta: `${e.startLabel} → ${e.endLabel}`,
    })),
    ...args.points.map((p) => ({
      kind: 'point' as const,
      id: p.id,
      label: p.title,
      meta: p.dateLabel,
    })),
  ];
}

export function computeComparedBounds(args: {
  compareItems: CompareRef[];
  pointMsById: Map<string, number>;
  eraRangeById: Map<string, { startMs: number; endMs: number }>;
}): { min: number; max: number } | null {
  let min = Infinity;
  let max = -Infinity;
  for (const ref of args.compareItems) {
    if (ref.kind === 'point') {
      const ms = args.pointMsById.get(ref.id);
      if (ms == null) continue;
      min = Math.min(min, ms);
      max = Math.max(max, ms);
    } else {
      const range = args.eraRangeById.get(ref.id);
      if (!range) continue;
      min = Math.min(min, range.startMs);
      max = Math.max(max, range.endMs);
    }
  }
  return Number.isFinite(min) && Number.isFinite(max) ? { min, max } : null;
}
