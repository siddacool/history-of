export function toggleSelectedId(ids: string[], id: string, checked: boolean): string[] {
  return checked ? [...new Set([...ids, id])] : ids.filter((x) => x !== id);
}

export function toggleAllIds(allIds: string[], checked: boolean): string[] {
  return checked ? [...allIds] : [];
}
