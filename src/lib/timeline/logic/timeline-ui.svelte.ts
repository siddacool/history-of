import type { CompareRef } from './timeline-compare';
import { isComparedRef } from './timeline-compare';

export class TimelineUiState {
  selectedPointId = $state<string | null>(null);
  selectedEraId = $state<string | null>(null);
  compareItems = $state<CompareRef[]>([]);
  compareOpen = $state(false);
  searchPaletteOpen = $state(false);
  compareAddOpen = $state(false);
  focusedEraId = $state<string | null>(null);

  get comparePointId(): string | null {
    return this.compareItems.find((i) => i.kind === 'point')?.id ?? null;
  }
  get compareEraId(): string | null {
    return this.compareItems.find((i) => i.kind === 'era')?.id ?? null;
  }

  clearSelection() {
    this.selectedPointId = null;
    this.selectedEraId = null;
    this.focusedEraId = null;
  }

  openCompare(ref: CompareRef) {
    this.compareOpen = true;
    this.compareItems = [ref];
    this.clearSelection();
  }

  closeCompare() {
    this.compareOpen = false;
    this.compareItems = [];
  }

  toggleCompare(ref: CompareRef) {
    if (!this.compareOpen) {
      this.openCompare(ref);
      return;
    }
    if (isComparedRef(this.compareItems, ref)) {
      this.compareItems = this.compareItems.filter(
        (i) => !(i.kind === ref.kind && i.id === ref.id),
      );
      if (this.compareItems.length === 0) this.closeCompare();
      return;
    }
    this.compareItems = [...this.compareItems, ref];
  }

  removeFromCompare(ref: CompareRef) {
    this.compareItems = this.compareItems.filter((i) => !(i.kind === ref.kind && i.id === ref.id));
    if (this.compareItems.length === 0) this.closeCompare();
  }
}
