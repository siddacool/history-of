<script lang="ts">
  import { formatIsoToDisplayDateTime } from '#lib/events';
  import type { EraEvent, PointEvent } from '#lib/events';
  import ComparePanelHeader from '../ComparePanelHeader/ComparePanelHeader.svelte';
  import ComparePanelToolbar from '../ComparePanelToolbar/ComparePanelToolbar.svelte';
  import ComparePanelBody from '../ComparePanelBody/ComparePanelBody.svelte';
  import {
    COMPARE_PREFS_KEY,
    compareColDefs,
    tsFromIso,
    yearsAgoLabel,
    yearsAgoValue,
    yearsBetween,
    type CompareColKey,
  } from '../../../logic/compare-panel';

  type CompareRef = { kind: 'point' | 'era'; id: string };
  interface CompareRow {
    ref: CompareRef;
    title: string;
    type: 'Event' | 'Era';
    dateLabel: string;
    dateLabelEnd: string;
    yearsAgo: string;
    yearsAgoValue: number;
    gap: string;
    gapValue: number;
    tags: string[];
    description: string;
    sortMs: number;
  }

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

  function loadPrefs(): {
    sortKey: 'date' | 'name';
    sortDir: 1 | -1;
    visibleCols: Record<CompareColKey, boolean>;
  } | null {
    if (typeof localStorage === 'undefined') return null;
    try {
      const raw = localStorage.getItem(COMPARE_PREFS_KEY);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch {
      return null;
    }
  }
  const savedPrefs = loadPrefs();
  let sortKey = $state<'date' | 'name'>(savedPrefs?.sortKey === 'name' ? 'name' : 'date');
  let sortDir = $state<1 | -1>(savedPrefs?.sortDir === -1 ? -1 : 1);

  function toggleSort(key: 'date' | 'name') {
    if (sortKey === key) sortDir = sortDir === 1 ? -1 : 1;
    else {
      sortKey = key;
      sortDir = 1;
    }
    savePrefs();
  }

  let { pointEvents, eras, items, onClose, onRemove, onOpen, onFit, onRequestAdd }: Props =
    $props();

  const colDefs = compareColDefs;
  let visibleCols = $state<Record<CompareColKey, boolean>>({
    yearsAgo: savedPrefs?.visibleCols?.yearsAgo ?? true,
    gap: savedPrefs?.visibleCols?.gap ?? true,
    tags: savedPrefs?.visibleCols?.tags ?? true,
    description: savedPrefs?.visibleCols?.description ?? false,
  });

  function savePrefs() {
    if (typeof localStorage === 'undefined') return;
    try {
      localStorage.setItem(COMPARE_PREFS_KEY, JSON.stringify({ sortKey, sortDir, visibleCols }));
    } catch {
      // ignore storage errors
    }
  }

  function toggleCol(key: CompareColKey) {
    visibleCols[key] = !visibleCols[key];
    savePrefs();
  }

  const rows = $derived.by(() => {
    const resolved: CompareRow[] = [];
    for (const ref of items) {
      if (ref.kind === 'point') {
        const p = pointEvents.find((x) => x.id === ref.id);
        if (!p) continue;
        const ms = tsFromIso(p.date);
        resolved.push({
          ref,
          title: p.title,
          type: 'Event',
          dateLabel: formatIsoToDisplayDateTime(p.date),
          dateLabelEnd: '',
          yearsAgo: yearsAgoLabel(p.date),
          yearsAgoValue: yearsAgoValue(p.date),
          gap: '-',
          gapValue: 0,
          tags: p.tags ?? [],
          description: (p.description ?? '').trim(),
          sortMs: ms,
        });
      } else {
        const e = eras.find((x) => x.id === ref.id);
        if (!e) continue;
        const ms = tsFromIso(e.start);
        resolved.push({
          ref,
          title: e.title,
          type: 'Era',
          dateLabel: formatIsoToDisplayDateTime(e.start),
          dateLabelEnd: formatIsoToDisplayDateTime(e.end),
          yearsAgo: yearsAgoLabel(e.start),
          yearsAgoValue: yearsAgoValue(e.start),
          gap: '-',
          gapValue: 0,
          tags: [],
          description: (e.description ?? '').trim(),
          sortMs: ms,
        });
      }
    }
    const chrono = [...resolved].sort((a, b) => a.sortMs - b.sortMs);
    for (let i = 0; i < chrono.length; i++) {
      if (i === 0) continue;
      const g = yearsBetween(chrono[i - 1].sortMs, chrono[i].sortMs);
      chrono[i] = { ...chrono[i], gap: g.label, gapValue: g.value };
    }
    const byId = new Map(chrono.map((r) => [r.ref.kind + ':' + r.ref.id, r]));
    const out = resolved.map((r) => byId.get(r.ref.kind + ':' + r.ref.id) ?? r);
    out.sort((a, b) => {
      if (sortKey === 'name') return sortDir * a.title.localeCompare(b.title);
      return sortDir * (a.sortMs - b.sortMs);
    });
    return out;
  });

  const maxYearsAgo = $derived(Math.max(1, ...rows.map((r) => r.yearsAgoValue)));
  const maxGap = $derived(Math.max(1, ...rows.map((r) => r.gapValue)));
</script>

<section class="compare-panel" aria-label="Compare items" style="--compare-max:1100px">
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
    .compare-panel__heading {
      min-width: 0;
      flex: 1;
    }
    .compare-panel__add-search {
      width: 100%;
    }
    .compare-panel__add-item {
      width: 100%;
      display: grid;
      grid-template-columns: auto 1fr auto;
      gap: var(--space-1-5);
      align-items: center;
      padding: 9px 10px;
      border: 0;
      border-radius: var(--radius-md);
      background: transparent;
      color: var(--text);
      font: inherit;
      text-align: left;
      cursor: pointer;
    }
    .compare-panel__add-item:hover {
      background: var(--bg-ui-hover);
    }
    .compare-panel__col-toggle:hover {
      background: var(--bg-ui-hover);
      color: var(--text);
    }
    .compare-table tbody tr:hover td {
      background: color-mix(in srgb, var(--bg-ui-hover) 40%, transparent);
    }
    .compare-table__sort:hover {
      color: var(--text);
    }
    .compare-table__chip--event {
      background: color-mix(in srgb, var(--tomato-9, #e54d2e) 14%, var(--bg-muted));
      color: var(--tomato-11, #d13415);
      border: 1px solid color-mix(in srgb, var(--tomato-9, #e54d2e) 24%, transparent);
    }
    :global([data-theme='dark']) .compare-table__bar {
      display: block;
      width: 112px;
      height: 4px;
      border-radius: var(--radius-full);
      background: color-mix(in srgb, var(--border) 85%, transparent);
      overflow: hidden;
    }
    .compare-table__bar-fill {
      display: block;
      height: 100%;
      border-radius: var(--radius-full);
      background: var(--accent-solid);
    }
    .compare-table__bar-fill.is-muted {
      background: var(--text-muted);
    }

    @media (max-width: 700px) {
      .compare-panel {
        height: min(78dvh, 720px);
      }
    }
  }
</style>
