const STORAGE_KEY = 'history-of:grid-visible';

class GridStore {
  visible = $state(true);

  constructor() {
    if (typeof window === 'undefined') return;
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved === '0' || saved === 'false') this.visible = false;
    if (saved === '1' || saved === 'true') this.visible = true;
  }

  setVisible(v: boolean) {
    this.visible = v;
    if (typeof window !== 'undefined') window.localStorage.setItem(STORAGE_KEY, v ? '1' : '0');
  }

  toggle() {
    this.setVisible(!this.visible);
  }
}

export const gridStore = new GridStore();
