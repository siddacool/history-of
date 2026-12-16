import { gridStore } from '#lib/common/store/grid/grid.store.svelte.ts';

const STORAGE_KEY = 'history-of:grid-visible';

export function initGrid(): void {
  if (typeof window === 'undefined') return;
  const saved = window.localStorage.getItem(STORAGE_KEY);
  if (saved === '0' || saved === 'false') gridStore.setVisibleState(false);
  if (saved === '1' || saved === 'true') gridStore.setVisibleState(true);
}

export function setGridVisible(v: boolean): void {
  gridStore.setVisibleState(v);
  if (typeof window !== 'undefined') window.localStorage.setItem(STORAGE_KEY, v ? '1' : '0');
}

export function toggleGrid(): void {
  setGridVisible(!gridStore.visible);
}
