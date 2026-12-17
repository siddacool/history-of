<script lang="ts">
  import Button from '#lib/common/ui/components/Button/Button.svelte';
  import IconButton from '#lib/common/ui/components/IconButton/IconButton.svelte';
  import Icon from '#lib/common/ui/components/icons/Icon.svelte';
  import Meter from '#lib/common/ui/components/Meter/Meter.svelte';
  import { formatIsoToDisplayDateTime } from '#lib/events';
  import type { EraEvent, PointEvent } from '#lib/events';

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

  const PREFS_KEY = 'history-of:compare:prefs';
  function loadPrefs(): {
    sortKey: 'date' | 'name';
    sortDir: 1 | -1;
    visibleCols: Record<ColKey, boolean>;
  } | null {
    if (typeof localStorage === 'undefined') return null;
    try {
      const raw = localStorage.getItem(PREFS_KEY);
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

  type ColKey = 'yearsAgo' | 'gap' | 'tags' | 'description';
  const colDefs: { key: ColKey; label: string }[] = [
    { key: 'yearsAgo', label: 'Years ago' },
    { key: 'gap', label: 'Gap' },
    { key: 'tags', label: 'Tags' },
    { key: 'description', label: 'Description' },
  ];
  let visibleCols = $state<Record<ColKey, boolean>>({
    yearsAgo: savedPrefs?.visibleCols?.yearsAgo ?? true,
    gap: savedPrefs?.visibleCols?.gap ?? true,
    tags: savedPrefs?.visibleCols?.tags ?? true,
    description: savedPrefs?.visibleCols?.description ?? false,
  });

  function savePrefs() {
    if (typeof localStorage === 'undefined') return;
    try {
      localStorage.setItem(PREFS_KEY, JSON.stringify({ sortKey, sortDir, visibleCols }));
    } catch {
      // ignore storage errors
    }
  }

  function toggleCol(key: ColKey) {
    visibleCols[key] = !visibleCols[key];
    savePrefs();
  }

  function yearsAgoLabel(iso: string): string {
    const year = Number(iso.slice(0, 4));
    if (!Number.isFinite(year)) return '';
    const nowYear = new Date().getFullYear();
    const diff = nowYear - year;
    if (diff === 0) return 'this year';
    if (diff > 0) return `${diff}y ago`;
    const ahead = Math.abs(diff);
    return `in ${ahead}y`;
  }

  function yearsAgoValue(iso: string): number {
    const year = Number(iso.slice(0, 4));
    if (!Number.isFinite(year)) return 0;
    return Math.abs(new Date().getFullYear() - year);
  }

  function yearsBetween(a: number, b: number): { label: string; value: number } {
    const years = Math.abs(b - a) / (1000 * 60 * 60 * 24 * 365.2425);
    if (years < 1) {
      const days = Math.round(Math.abs(b - a) / (1000 * 60 * 60 * 24));
      return { label: `${days}d`, value: years };
    }
    return { label: `${years.toFixed(years < 10 ? 1 : 0)}y`, value: years };
  }

  function tsFromIso(iso: string): number {
    const t = Date.parse(iso);
    if (Number.isFinite(t)) return t;
    const m = iso.match(/^(-?)(\d{4,})/);
    if (!m) return 0;
    const sign = m[1] === '-' ? -1 : 1;
    return sign * Number(m[2]) * 365.2425 * 24 * 60 * 60 * 1000;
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
  <header class="compare-panel__header">
    <div class="compare-panel__heading">
      <p class="compare-panel__eyebrow">Compare</p>
      <h2 class="compare-panel__title">{rows.length} selected</h2>
    </div>
    <div class="compare-panel__header-actions">
      {#if onRequestAdd}
        <Button size="sm" variant="ghost" onclick={onRequestAdd}>
          <Icon name="plus" size={15} />Add event
        </Button>
      {/if}
      {#if onFit}
        <Button size="sm" variant="ghost" onclick={onFit}><Icon role="fit" size={15} />Fit</Button>
      {/if}
      <IconButton label="Close compare" variant="ghost" onclick={onClose}>
        <Icon role="close" />
      </IconButton>
    </div>
  </header>

  <div class="compare-panel__toolbar">
    <div class="compare-panel__cols" aria-label="Show columns">
      {#each colDefs as col (col.key)}
        <button
          type="button"
          class="compare-panel__col-toggle"
          aria-pressed={visibleCols[col.key]}
          onclick={() => toggleCol(col.key)}
        >
          {col.label}
        </button>
      {/each}
    </div>
  </div>

  <div class="compare-panel__body">
    {#if rows.length === 0}
      <div class="compare-panel__empty-state">
        <p class="compare-panel__empty">No items to compare yet.</p>
        {#if onRequestAdd}
          <Button size="sm" variant="default" onclick={onRequestAdd}>
            <Icon name="plus" size={15} />Add event
          </Button>
        {/if}
      </div>
    {:else}
      <div class="compare-panel__scroll">
        <table class="compare-table">
          <thead>
            <tr>
              <th
                class="compare-table__name-col"
                aria-sort={sortKey === 'name'
                  ? sortDir === 1
                    ? 'ascending'
                    : 'descending'
                  : 'none'}
              >
                <button
                  type="button"
                  class="compare-table__sort"
                  onclick={() => toggleSort('name')}
                >
                  Event / Era <span class="compare-table__sort-ind" aria-hidden="true">
                    {sortKey === 'name' ? (sortDir === 1 ? '↑' : '↓') : ''}
                  </span>
                </button>
              </th>
              <th
                aria-sort={sortKey === 'date'
                  ? sortDir === 1
                    ? 'ascending'
                    : 'descending'
                  : 'none'}
              >
                <button
                  type="button"
                  class="compare-table__sort"
                  onclick={() => toggleSort('date')}
                >
                  Date <span class="compare-table__sort-ind" aria-hidden="true">
                    {sortKey === 'date' ? (sortDir === 1 ? '↑' : '↓') : ''}
                  </span>
                </button>
              </th>
              {#if visibleCols.yearsAgo}<th>Years ago</th>{/if}
              {#if visibleCols.gap}<th>Gap</th>{/if}
              {#if visibleCols.tags}<th>Tags</th>{/if}
              {#if visibleCols.description}<th>Description</th>{/if}
              <th class="compare-table__actions-col"></th>
            </tr>
          </thead>
          <tbody>
            {#each rows as row (row.ref.kind + ':' + row.ref.id)}
              <tr>
                <td class="compare-table__name-col">
                  <div class="compare-table__name-main">
                    <button
                      type="button"
                      class="compare-table__open"
                      onclick={() => onOpen(row.ref)}
                    >
                      {row.title}
                    </button>
                    <span
                      class={`compare-table__chip ${row.ref.kind === 'era' ? 'compare-table__chip--era' : 'compare-table__chip--event'}`}
                    >
                      {row.type}
                    </span>
                  </div>
                </td>
                <td class="compare-table__date">
                  <span class="compare-table__date-line">{row.dateLabel}</span>
                  {#if row.dateLabelEnd}
                    <span class="compare-table__date-line compare-table__date-line--end">
                      {row.dateLabelEnd}
                    </span>
                  {/if}
                </td>
                {#if visibleCols.yearsAgo}
                  <td>
                    <div class="compare-table__metric">
                      <span class="compare-table__metric-value">{row.yearsAgo}</span>
                      <Meter
                        value={row.yearsAgoValue}
                        min={0}
                        max={maxYearsAgo || 1}
                        label={`Years ago ${row.yearsAgo}`}
                        intent="primary"
                      />
                    </div>
                  </td>
                {/if}
                {#if visibleCols.gap}
                  <td>
                    <div class="compare-table__metric">
                      <span class="compare-table__metric-value">
                        {row.gap === '-' ? 'First' : `+${row.gap}`}
                      </span>
                      <Meter
                        value={row.gapValue}
                        min={0}
                        max={maxGap || 1}
                        label={`Gap ${row.gap}`}
                        intent="neutral"
                      />
                    </div>
                  </td>
                {/if}
                {#if visibleCols.tags}
                  <td>
                    {#if row.tags.length > 0}
                      <div class="compare-table__tags">
                        {#each row.tags as tag (tag)}<span class="compare-table__tag">
                            {tag}
                          </span>{/each}
                      </div>
                    {:else}
                      <span class="compare-table__muted">-</span>
                    {/if}
                  </td>
                {/if}
                {#if visibleCols.description}
                  <td class="compare-table__desc-cell">
                    {#if row.description}
                      <p class="compare-table__desc">
                        {row.description.slice(0, 140)}{row.description.length > 140 ? '…' : ''}
                      </p>
                    {:else}
                      <span class="compare-table__muted">-</span>
                    {/if}
                  </td>
                {/if}
                <td class="compare-table__actions-col">
                  <IconButton
                    label={`Remove ${row.title}`}
                    variant="ghost"
                    size="sm"
                    onclick={() => onRemove(row.ref)}
                  >
                    <Icon role="close" size={14} />
                  </IconButton>
                </td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
    {/if}
  </div>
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
    .compare-panel__header {
      flex: none;
      display: flex;
      align-items: flex-start;
      gap: var(--space-1);
      padding: 16px 18px 10px;
    }
    .compare-panel__heading {
      min-width: 0;
      flex: 1;
    }
    .compare-panel__eyebrow {
      margin: 0 0 2px;
      font-size: var(--text-xs);
      font-weight: 600;
      color: var(--text-muted);
    }
    .compare-panel__title {
      margin: 0;
      font-size: var(--text-xl);
      line-height: 1.2;
      font-weight: 800;
      color: var(--text);
      letter-spacing: -0.01em;
    }
    .compare-panel__header-actions {
      display: flex;
      align-items: center;
      gap: var(--space-1);
      flex: none;
    }

    .compare-panel__toolbar {
      flex: none;
      display: grid;
      gap: var(--space-1);
      padding: 0 18px 12px;
      border-bottom: 1px solid var(--border-subtle);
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

    .compare-panel__cols {
      display: flex;
      align-items: center;
      gap: var(--space-1);
      flex-wrap: wrap;
    }
    .compare-panel__col-toggle {
      border: 1px solid var(--border);
      background: transparent;
      color: var(--text-muted);
      font: inherit;
      font-size: var(--text-sm);
      font-weight: 600;
      line-height: 1;
      padding: 8px 12px;
      border-radius: var(--radius-full);
      cursor: pointer;
    }
    .compare-panel__col-toggle:hover {
      background: var(--bg-ui-hover);
      color: var(--text);
    }
    .compare-panel__col-toggle[aria-pressed='true'] {
      background: color-mix(in srgb, var(--amber-4, #ffe7b3) 75%, var(--bg-elevated));
      border-color: color-mix(in srgb, var(--amber-7, #e0a458) 35%, transparent);
      color: var(--text);
    }

    .compare-panel__body {
      flex: 1;
      min-height: 0;
      overflow: hidden;
    }
    .compare-panel__scroll {
      height: 100%;
      overflow: auto;
    }
    .compare-panel__empty {
      margin: 0;
      padding: 18px;
      color: var(--text-muted);
      font-size: var(--text-md);
    }

    .compare-table {
      width: 100%;
      min-width: 760px;
      border-collapse: separate;
      border-spacing: 0;
      font-size: 1rem;
      color: var(--text);
    }
    .compare-table th,
    .compare-table td {
      padding: 14px 16px;
      border-bottom: 1px solid var(--border-subtle);
      vertical-align: top;
      text-align: left;
    }
    .compare-table th {
      position: sticky;
      top: 0;
      z-index: 1;
      background: color-mix(in srgb, var(--bg-elevated) 97%, transparent);
      font-size: var(--text-xs);
      font-weight: 700;
      color: var(--text-muted);
      white-space: nowrap;
    }
    .compare-table tbody tr:hover td {
      background: color-mix(in srgb, var(--bg-ui-hover) 40%, transparent);
    }
    .compare-table__sort {
      all: unset;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      color: inherit;
      font: inherit;
    }
    .compare-table__sort:hover {
      color: var(--text);
    }
    .compare-table__sort-ind {
      min-width: 10px;
      color: var(--text-muted);
    }
    .compare-table__name-col {
      min-width: 240px;
    }
    .compare-table__actions-col {
      width: 52px;
      text-align: right;
      vertical-align: middle;
    }

    .compare-table__name-main {
      display: grid;
      gap: var(--space-1);
      align-content: start;
    }
    .compare-table__open {
      border: 0;
      background: transparent;
      color: var(--text);
      cursor: pointer;
      font: inherit;
      font-size: 1rem;
      font-weight: 700;
      line-height: 1.3;
      padding: 0;
      text-align: left;
    }
    .compare-table__open:hover {
      color: var(--accent-text);
      text-decoration: underline;
      text-underline-offset: 2px;
    }

    .compare-table__chip {
      display: inline-flex;
      width: fit-content;
      font-size: var(--text-xs);
      font-weight: 600;
      padding: 5px 10px;
      border-radius: var(--radius-full);
      flex: none;
    }
    .compare-table__chip--event {
      background: color-mix(in srgb, var(--tomato-9, #e54d2e) 14%, var(--bg-muted));
      color: var(--tomato-11, #d13415);
      border: 1px solid color-mix(in srgb, var(--tomato-9, #e54d2e) 24%, transparent);
    }
    .compare-table__chip--era {
      background: color-mix(in srgb, #2ea043 14%, var(--bg-muted));
      color: #1f7a34;
      border: 1px solid color-mix(in srgb, #2ea043 24%, transparent);
    }
    :global([data-theme='dark']) .compare-table__chip--era {
      color: #7ee787;
    }

    .compare-table__date {
      min-width: 170px;
    }
    .compare-table__date-line {
      display: block;
      font-size: 1rem;
      line-height: 1.5;
      color: var(--text);
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
    }
    .compare-table__date-line--end {
      color: var(--text-muted);
      margin-top: 2px;
    }

    .compare-table__metric {
      display: grid;
      gap: var(--space-1);
      min-width: 120px;
    }
    .compare-table__metric-value {
      font-size: 1rem;
      font-weight: 600;
      color: var(--text);
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
    }
    .compare-table__bar {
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

    .compare-table__tags {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      min-width: 140px;
    }
    .compare-table__tag {
      font-size: var(--text-xs);
      font-weight: 600;
      padding: 3px 10px;
      border-radius: var(--radius-full);
      border: 1px solid var(--border);
      color: var(--text-muted);
      background: transparent;
    }
    .compare-table__muted {
      color: var(--text-muted);
      font-size: 1rem;
    }

    .compare-table__desc-cell {
      width: 300px;
      min-width: 300px;
      max-width: 300px;
    }
    .compare-table__desc {
      margin: 0;
      width: 300px;
      max-width: 300px;
      font-size: 1rem;
      line-height: 1.55;
      color: var(--text);
      display: -webkit-box;
      -webkit-line-clamp: 3;
      line-clamp: 3;
      -webkit-box-orient: vertical;
      overflow: hidden;
      overflow-wrap: anywhere;
    }

    @media (max-width: 700px) {
      .compare-panel {
        height: min(78dvh, 720px);
      }
      .compare-panel__header {
        padding: 14px 14px 10px;
      }
      .compare-panel__toolbar {
        padding: 0 14px 12px;
      }
      .compare-table th,
      .compare-table td {
        padding: 12px 12px;
      }
    }
  }
</style>
