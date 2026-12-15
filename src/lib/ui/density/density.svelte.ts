export type Density = 'compact' | 'normal' | 'comfortable';

const STORAGE_KEY = 'history-of.density';

function isDensity(value: string | null): value is Density {
  return value === 'compact' || value === 'normal' || value === 'comfortable';
}

class DensityStore {
  value = $state<Density>('comfortable');

  init(): void {
    if (typeof window === 'undefined') return;
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (isDensity(saved)) this.value = saved;
    this.apply();
  }

  set(value: Density): void {
    this.value = value;
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(STORAGE_KEY, value);
    }
    this.apply();
  }

  apply(): void {
    if (typeof document === 'undefined') return;
    document.documentElement.dataset.density = this.value;
  }

  get scale(): number {
    if (this.value === 'compact') return 0.92;
    if (this.value === 'comfortable') return 1.14;
    return 1;
  }
}

export const densityStore = new DensityStore();
