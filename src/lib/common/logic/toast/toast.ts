import { toastStore, type ToastKind } from '#lib/common/store/toast/toast.store.svelte.ts';

function makeId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function pushToast(message: string, kind: ToastKind = 'info', timeoutMs = 3500): string {
  const id = makeId();
  toastStore.add({ id, kind, message });
  if (typeof window !== 'undefined' && timeoutMs > 0) {
    window.setTimeout(() => {
      dismissToast(id);
    }, timeoutMs);
  }
  return id;
}

export function dismissToast(id: string): void {
  toastStore.remove(id);
}
