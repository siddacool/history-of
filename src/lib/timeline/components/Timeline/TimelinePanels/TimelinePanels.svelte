<script lang="ts">
  import TimelineCommandPalette from '../TimelineCommandPalette/TimelineCommandPalette.svelte';
  import TimelineComparePanel from '../TimelineComparePanel/TimelineComparePanel.svelte';
  import type { EraEvent, PointEvent } from '#lib/events';

  type CompareRef = { kind: 'point' | 'era'; id: string };
  type PaletteItem = { kind: 'point' | 'era'; id: string; label: string; meta: string };

  interface Props {
    searchPaletteOpen: boolean;
    compareAddOpen: boolean;
    paletteItems: PaletteItem[];
    compareAddItems: PaletteItem[];
    compareOpen: boolean;
    compareItems: CompareRef[];
    pointEvents: PointEvent[];
    eras: EraEvent[];
    onSearchOpenChange: (open: boolean) => void;
    onCompareAddOpenChange: (open: boolean) => void;
    onPaletteSelect: (item: PaletteItem) => void;
    onCompareAddSelect: (item: PaletteItem) => void;
    onCompareClose: () => void;
    onCompareRemove: (ref: CompareRef) => void;
    onCompareFit: () => void;
    onCompareRequestAdd: () => void;
    onCompareOpen: (ref: CompareRef) => void;
  }

  let {
    searchPaletteOpen,
    compareAddOpen,
    paletteItems,
    compareAddItems,
    compareOpen,
    compareItems,
    pointEvents,
    eras,
    onSearchOpenChange,
    onCompareAddOpenChange,
    onPaletteSelect,
    onCompareAddSelect,
    onCompareClose,
    onCompareRemove,
    onCompareFit,
    onCompareRequestAdd,
    onCompareOpen,
  }: Props = $props();
</script>

<TimelineCommandPalette
  open={searchPaletteOpen}
  onOpenChange={onSearchOpenChange}
  items={paletteItems}
  onSelect={onPaletteSelect}
/>
<TimelineCommandPalette
  open={compareAddOpen}
  onOpenChange={onCompareAddOpenChange}
  items={compareAddItems}
  placeholder="Search events and eras to add..."
  ariaLabel="Add to compare"
  emptyText="No more items to add."
  onSelect={onCompareAddSelect}
/>

{#if compareOpen}
  <TimelineComparePanel
    {pointEvents}
    {eras}
    items={compareItems}
    onClose={onCompareClose}
    onRemove={onCompareRemove}
    onFit={onCompareFit}
    onRequestAdd={onCompareRequestAdd}
    onOpen={onCompareOpen}
  />
{/if}
