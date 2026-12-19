import { formatIsoToDisplayDateTime } from '#lib/events';
import type { EraEvent, PointEvent } from '#lib/events';

export type CompareColKey = 'yearsAgo' | 'gap' | 'tags' | 'description';
export type CompareRef = { kind: 'point' | 'era'; id: string };

export interface CompareRow {
  ref: CompareRef;
  title: string;
  type: 'Event' | 'Era';
  dateLabel: string;
  dateLabelEnd: string;
  yearsAgo: string;
  yearsAgoValue: number;
  gap: string;
  gapValue: number;
  tags: string[];
  description: string;
  sortMs: number;
}

export interface ComparePrefs {
  sortKey: 'date' | 'name';
  sortDir: 1 | -1;
  visibleCols: Record<CompareColKey, boolean>;
}

export const COMPARE_PREFS_KEY = 'history-of:compare:prefs';

export const compareColDefs: { key: CompareColKey; label: string }[] = [
  { key: 'yearsAgo', label: 'Years ago' },
  { key: 'gap', label: 'Gap' },
  { key: 'tags', label: 'Tags' },
  { key: 'description', label: 'Description' },
];

export function yearsAgoLabel(iso: string): string {
  const year = Number(iso.slice(0, 4));
  if (!Number.isFinite(year)) return '';
  const nowYear = new Date().getFullYear();
  const diff = nowYear - year;
  if (diff === 0) return 'this year';
  if (diff > 0) return `${diff}y ago`;
  const ahead = Math.abs(diff);
  return `in ${ahead}y`;
}

export function yearsAgoValue(iso: string): number {
  const year = Number(iso.slice(0, 4));
  if (!Number.isFinite(year)) return 0;
  return Math.abs(new Date().getFullYear() - year);
}

export function yearsBetween(a: number, b: number): { label: string; value: number } {
  const years = Math.abs(b - a) / (1000 * 60 * 60 * 24 * 365.2425);
  if (years < 1) {
    const days = Math.round(Math.abs(b - a) / (1000 * 60 * 60 * 24));
    return { label: `${days}d`, value: years };
  }
  return { label: `${years.toFixed(years < 10 ? 1 : 0)}y`, value: years };
}

export function tsFromIso(iso: string): number {
  const t = Date.parse(iso);
  if (Number.isFinite(t)) return t;
  const m = iso.match(/^(-?)(\d{4,})/);
  if (!m) return 0;
  const sign = m[1] === '-' ? -1 : 1;
  return sign * Number(m[2]) * 365.2425 * 24 * 60 * 60 * 1000;
}

export function loadComparePrefs(): ComparePrefs | null {
  if (typeof localStorage === 'undefined') return null;
  try {
    const raw = localStorage.getItem(COMPARE_PREFS_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as ComparePrefs;
  } catch {
    return null;
  }
}

export function saveComparePrefs(prefs: ComparePrefs): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(COMPARE_PREFS_KEY, JSON.stringify(prefs));
  } catch {
    // ignore storage errors
  }
}

export function buildCompareRows(params: {
  pointEvents: PointEvent[];
  eras: EraEvent[];
  items: CompareRef[];
  sortKey: 'date' | 'name';
  sortDir: 1 | -1;
}): CompareRow[] {
  const { pointEvents, eras, items, sortKey, sortDir } = params;
  const resolved: CompareRow[] = [];
  for (const ref of items) {
    if (ref.kind === 'point') {
      const p = pointEvents.find((x) => x.id === ref.id);
      if (!p) continue;
      const ms = tsFromIso(p.date);
      resolved.push({
        ref,
        title: p.title,
        type: 'Event',
        dateLabel: formatIsoToDisplayDateTime(p.date),
        dateLabelEnd: '',
        yearsAgo: yearsAgoLabel(p.date),
        yearsAgoValue: yearsAgoValue(p.date),
        gap: '-',
        gapValue: 0,
        tags: p.tags ?? [],
        description: (p.description ?? '').trim(),
        sortMs: ms,
      });
    } else {
      const e = eras.find((x) => x.id === ref.id);
      if (!e) continue;
      const ms = tsFromIso(e.start);
      resolved.push({
        ref,
        title: e.title,
        type: 'Era',
        dateLabel: formatIsoToDisplayDateTime(e.start),
        dateLabelEnd: formatIsoToDisplayDateTime(e.end),
        yearsAgo: yearsAgoLabel(e.start),
        yearsAgoValue: yearsAgoValue(e.start),
        gap: '-',
        gapValue: 0,
        tags: [],
        description: (e.description ?? '').trim(),
        sortMs: ms,
      });
    }
  }
  const chrono = [...resolved].sort((a, b) => a.sortMs - b.sortMs);
  for (let i = 0; i < chrono.length; i++) {
    if (i === 0) continue;
    const g = yearsBetween(chrono[i - 1].sortMs, chrono[i].sortMs);
    chrono[i] = { ...chrono[i], gap: g.label, gapValue: g.value };
  }
  const byId = new Map(chrono.map((r) => [r.ref.kind + ':' + r.ref.id, r]));
  const out = resolved.map((r) => byId.get(r.ref.kind + ':' + r.ref.id) ?? r);
  out.sort((a, b) => {
    if (sortKey === 'name') return sortDir * a.title.localeCompare(b.title);
    return sortDir * (a.sortMs - b.sortMs);
  });
  return out;
}
