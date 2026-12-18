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
  detailsHistory = $state<CompareRef[]>([]);

  get comparePointId(): string | null {
    return this.compareItems.find((i) => i.kind === 'point')?.id ?? null;
  }
  get compareEraId(): string | null {
    return this.compareItems.find((i) => i.kind === 'era')?.id ?? null;
  }

  isCompared(ref: CompareRef): boolean {
    return isComparedRef(this.compareItems, ref);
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
    if (this.isCompared(ref)) {
      this.compareItems = this.compareItems.filter(
        (i) => !(i.kind === ref.kind && i.id === ref.id),
      );
      if (this.compareItems.length === 0) this.closeCompare();
      return;
    }
    this.compareItems = [...this.compareItems, ref];
  }

  addToCompare(ref: CompareRef) {
    if (!this.compareOpen) {
      this.compareOpen = true;
      this.compareItems = [ref];
      return;
    }
    if (!this.isCompared(ref)) this.compareItems = [...this.compareItems, ref];
  }

  removeFromCompare(ref: CompareRef) {
    this.compareItems = this.compareItems.filter((i) => !(i.kind === ref.kind && i.id === ref.id));
    if (this.compareItems.length === 0) this.closeCompare();
  }

  selectedRef(): CompareRef | null {
    if (this.selectedPointId) return { kind: 'point', id: this.selectedPointId };
    if (this.selectedEraId) return { kind: 'era', id: this.selectedEraId };
    return null;
  }

  openDetailsFor(ref: CompareRef, pushHistory = false) {
    this.closeCompare();
    const current = this.selectedRef();
    if (pushHistory && current && (current.kind !== ref.kind || current.id !== ref.id)) {
      this.detailsHistory = [...this.detailsHistory, current];
    } else if (!pushHistory) {
      this.detailsHistory = [];
    }
    this.selectedPointId = ref.kind === 'point' ? ref.id : null;
    this.selectedEraId = ref.kind === 'era' ? ref.id : null;
  }

  goBackDetails(): CompareRef | null {
    const prev = this.detailsHistory[this.detailsHistory.length - 1] ?? null;
    if (!prev) return null;
    this.detailsHistory = this.detailsHistory.slice(0, -1);
    this.selectedPointId = prev.kind === 'point' ? prev.id : null;
    this.selectedEraId = prev.kind === 'era' ? prev.id : null;
    return prev;
  }

  closeDetails() {
    this.selectedPointId = null;
    this.selectedEraId = null;
    this.focusedEraId = null;
    this.detailsHistory = [];
  }
}
