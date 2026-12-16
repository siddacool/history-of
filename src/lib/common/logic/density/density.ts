import { densityStore, type Density } from '#lib/common/store/density/density.store.svelte.ts';
const STORAGE_KEY = 'history-of.density';
function isDensity(value: string | null): value is Density {
  return value === 'compact' || value === 'normal' || value === 'comfortable';
}
function applyDensity(value: Density): void {
  if (typeof document === 'undefined') return;
  document.documentElement.dataset.density = value;
}
export function initDensity(): void {
  if (typeof window === 'undefined') return;
  const saved = window.localStorage.getItem(STORAGE_KEY);
  const value = isDensity(saved) ? saved : 'comfortable';
  densityStore.setValueState(value);
  applyDensity(value);
}
export function setDensity(value: Density): void {
  densityStore.setValueState(value);
  if (typeof window !== 'undefined') window.localStorage.setItem(STORAGE_KEY, value);
  applyDensity(value);
}
