export type ToastKind = 'success' | 'error' | 'info';

export interface ToastItem {
  id: string;
  kind: ToastKind;
  message: string;
}

class ToastStore {
  items = $state<ToastItem[]>([]);

  push(message: string, kind: ToastKind = 'info', timeoutMs = 3500): string {
    const id = makeId();
    this.items.push({ id, kind, message });
    if (typeof window !== 'undefined' && timeoutMs > 0) {
      window.setTimeout(() => {
        this.dismiss(id);
      }, timeoutMs);
    }
    return id;
  }

  dismiss(id: string): void {
    const idx = this.items.findIndex((t) => t.id === id);
    if (idx >= 0) this.items.splice(idx, 1);
  }
}

function makeId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export const toastStore = new ToastStore();
