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
