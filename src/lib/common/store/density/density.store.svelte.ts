export type Density = 'compact' | 'normal' | 'comfortable';
class DensityStore {
  value = $state<Density>('comfortable');
  setValueState(value: Density): void {
    this.value = value;
  }
  get scale(): number {
    if (this.value === 'compact') return 0.92;
    if (this.value === 'comfortable') return 1.14;
    return 1;
  }
}
export const densityStore = new DensityStore();
