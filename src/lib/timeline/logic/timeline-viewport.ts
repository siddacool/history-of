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

export function computePointFitRange(
  ms: number,
  domainSpan: number,
): { startMs: number; endMs: number } {
  const pad = Math.max(domainSpan / 200, 1);
  return { startMs: ms - pad, endMs: ms + pad };
}

export function computeEraFitRange(
  startMs: number,
  endMs: number,
  domainSpan: number,
): { startMs: number; endMs: number } {
  const pad = Math.max((endMs - startMs) * 0.15, domainSpan / 200, 1);
  return { startMs: startMs - pad, endMs: endMs + pad };
}

export function computeBoundsFitRange(
  minMs: number,
  maxMs: number,
  domainSpan: number,
): { startMs: number; endMs: number } {
  if (minMs === maxMs) {
    const pad = Math.max(domainSpan / 200, 1);
    return { startMs: minMs - pad, endMs: maxMs + pad };
  }
  const pad = Math.max((maxMs - minMs) * 0.15, domainSpan / 200, 1);
  return { startMs: minMs - pad, endMs: maxMs + pad };
}

export function parseJumpDateInput(value: string): number | null {
  const v = value.trim();
  if (!v) return null;
  const yearMatch = v.match(/^(-?\d{1,6})(?:-(\d{2}))?(?:-(\d{2}))?$/);
  let ms: number | null = null;
  if (yearMatch) {
    const year = Number(yearMatch[1]);
    const month = Number(yearMatch[2] ?? '01');
    const day = Number(yearMatch[3] ?? '01');
    if (year >= 1 && year <= 9999) {
      ms = Date.UTC(year, month - 1, day, 0, 0, 0, 0);
    } else {
      ms =
        Date.UTC(1970, 0, 1) +
        Math.round((year - 1970) * 365.2425 * 86400000) +
        (month - 1) * 30 * 86400000 +
        (day - 1) * 86400000;
    }
  } else {
    const t = Date.parse(v);
    if (!Number.isNaN(t)) ms = t;
  }
  return ms != null && Number.isFinite(ms) ? ms : null;
}
