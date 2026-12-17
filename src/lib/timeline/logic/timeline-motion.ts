export function prefersReducedMotionNow(): boolean {
  if (typeof window === 'undefined') return false;
  const pref = document.documentElement.dataset.motion;
  if (pref === 'reduce') return true;
  if (pref === 'full') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
