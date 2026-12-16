class GridStore {
  visible = $state(true);

  setVisibleState(v: boolean): void {
    this.visible = v;
  }
}

export const gridStore = new GridStore();
