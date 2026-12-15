const STORAGE_KEY = 'history-of.bookmarks.v1';

function load(): Set<string> {
  if (typeof window === 'undefined') return new Set();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return new Set();
    const arr = JSON.parse(raw);
    return Array.isArray(arr) ? new Set(arr.filter((x) => typeof x === 'string')) : new Set();
  } catch { return new Set(); }
}

class BookmarkStore {
  ids = $state<Set<string>>(new Set());

  init(): void { this.ids = load(); }
  has(id: string): boolean { return this.ids.has(id); }
  toggle(id: string): void {
    const next = new Set(this.ids);
    if (next.has(id)) next.delete(id); else next.add(id);
    this.ids = next;
    if (typeof window !== 'undefined') window.localStorage.setItem(STORAGE_KEY, JSON.stringify([...next]));
  }
}

export const bookmarkStore = new BookmarkStore();
