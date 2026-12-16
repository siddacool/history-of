import {
  motionStore,
  type MotionPreference,
} from '#lib/common/store/motion/motion.store.svelte.ts';
const STORAGE_KEY = 'history-of.motion';
function isMotionPreference(value: string | null): value is MotionPreference {
  return value === 'system' || value === 'reduce' || value === 'full';
}
function applyMotion(preference: MotionPreference): void {
  if (typeof document === 'undefined') return;
  document.documentElement.dataset.motion = preference;
}
export function initMotion(): void {
  if (typeof window === 'undefined') return;
  const saved = window.localStorage.getItem(STORAGE_KEY);
  const pref = isMotionPreference(saved) ? saved : 'system';
  motionStore.setPreferenceState(pref);
  applyMotion(pref);
}
export function setMotionPreference(preference: MotionPreference): void {
  motionStore.setPreferenceState(preference);
  if (typeof window !== 'undefined') window.localStorage.setItem(STORAGE_KEY, preference);
  applyMotion(preference);
}
