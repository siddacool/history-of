<script lang="ts">
  import type { EraEvent, PointEvent } from '#lib/events';
  import ComparePanelHeader from '../ComparePanelHeader/ComparePanelHeader.svelte';
  import ComparePanelToolbar from '../ComparePanelToolbar/ComparePanelToolbar.svelte';
  import ComparePanelBody from '../ComparePanelBody/ComparePanelBody.svelte';
  import {
    compareColDefs,
    loadComparePrefs,
    saveComparePrefs,
    buildCompareRows,
    type CompareColKey,
    type CompareRef,
  } from '../../../logic/compare-panel';

  interface Props {
    pointEvents: PointEvent[];
    eras: EraEvent[];
    items: CompareRef[];
    onClose: () => void;
    onRemove: (ref: CompareRef) => void;
    onOpen: (ref: CompareRef) => void;
    onFit?: () => void;
    onRequestAdd?: () => void;
  }

  let { pointEvents, eras, items, onClose, onRemove, onOpen, onFit, onRequestAdd }: Props =
    $props();

  const savedPrefs = loadComparePrefs();
  let sortKey = $state<'date' | 'name'>(savedPrefs?.sortKey === 'name' ? 'name' : 'date');
  let sortDir = $state<1 | -1>(savedPrefs?.sortDir === -1 ? -1 : 1);
  let visibleCols = $state<Record<CompareColKey, boolean>>({
    yearsAgo: savedPrefs?.visibleCols?.yearsAgo ?? true,
    gap: savedPrefs?.visibleCols?.gap ?? true,
    tags: savedPrefs?.visibleCols?.tags ?? true,
    description: savedPrefs?.visibleCols?.description ?? false,
  });

  function persistPrefs() {
    saveComparePrefs({ sortKey, sortDir, visibleCols });
  }

  function toggleSort(key: 'date' | 'name') {
    if (sortKey === key) sortDir = sortDir === 1 ? -1 : 1;
    else {
      sortKey = key;
      sortDir = 1;
    }
    persistPrefs();
  }

  function toggleCol(key: CompareColKey) {
    visibleCols[key] = !visibleCols[key];
    persistPrefs();
  }

  const colDefs = compareColDefs;
  const rows = $derived(buildCompareRows({ pointEvents, eras, items, sortKey, sortDir }));
  const maxYearsAgo = $derived(Math.max(1, ...rows.map((r) => r.yearsAgoValue)));
  const maxGap = $derived(Math.max(1, ...rows.map((r) => r.gapValue)));
</script>

<section class="compare-panel" aria-label="Compare items">
  <ComparePanelHeader count={rows.length} {onRequestAdd} {onFit} {onClose} />
  <ComparePanelToolbar {colDefs} {visibleCols} onToggle={toggleCol} />
  <ComparePanelBody
    {rows}
    {visibleCols}
    {sortKey}
    {sortDir}
    {maxYearsAgo}
    {maxGap}
    onToggleSort={toggleSort}
    {onOpen}
    {onRemove}
    {onRequestAdd}
  />
</section>

<style lang="scss">
  @layer components {
    .compare-panel {
      position: absolute;
      left: 50%;
      bottom: 0;
      transform: translateX(-50%);
      width: min(100%, 1500px);
      height: min(52dvh, 520px);
      z-index: 25;
      display: flex;
      flex-direction: column;
      border: 1px solid var(--border);
      border-bottom: 0;
      border-radius: 18px 18px 0 0;
      background: color-mix(in srgb, var(--bg-elevated) 97%, transparent);
      box-shadow: 0 -10px 40px var(--shadow-color);
      backdrop-filter: blur(8px);
      overflow: hidden;
    }

    @media (max-width: 700px) {
      .compare-panel {
        height: min(78dvh, 720px);
      }
    }
  }
</style>
