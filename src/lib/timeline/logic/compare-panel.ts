export type CompareColKey = 'yearsAgo' | 'gap' | 'tags' | 'description';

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
