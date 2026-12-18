export function clamp(n: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, n));
}

export function computeScrubValue(
  domainMinMs: number,
  domainMaxMs: number,
  startMs: number,
  endMs: number,
): number {
  const center = (startMs + endMs) / 2;
  const span = Math.max(domainMaxMs - domainMinMs, 1);
  return Math.round(((center - domainMinMs) / span) * 1000);
}

export function scrubToRange(
  domainMinMs: number,
  domainMaxMs: number,
  value: number,
  currentStartMs: number,
  currentEndMs: number,
): { startMs: number; endMs: number } {
  const span = Math.max(domainMaxMs - domainMinMs, 1);
  const center = domainMinMs + (value / 1000) * span;
  const half = Math.max((currentEndMs - currentStartMs) / 2, span / 2000);
  return { startMs: center - half, endMs: center + half };
}
